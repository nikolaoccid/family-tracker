import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LocationHistory } from '../entitites/location-history.entity';
import { FamilyMember } from '../entitites/family-member.entity';
import { LocationDto } from '../models/location.model';
import { LocationVisibilityService } from './location-visibility.service';
import { User } from '../users/user.entity';
import { Alert } from '../entitites/alert.entity';
import { NotificationService } from './notification.service';
import { isNearAndRecent } from '../utils/calculateDistance';

@Injectable()
export class LocationService {
  constructor(
    @InjectRepository(LocationHistory)
    private readonly historyRepo: Repository<LocationHistory>,

    @InjectRepository(Alert)
    private readonly alertRepo: Repository<Alert>,

    @InjectRepository(FamilyMember)
    private readonly memberRepo: Repository<FamilyMember>,

    private readonly visibilityService: LocationVisibilityService,
    private readonly notificationService: NotificationService,
  ) {}

  async createPoint(user: User, data: LocationDto) {
    try {
      const last = await this.historyRepo.findOne({
        where: { userId: user.id },
        order: { timestamp: 'DESC' },
      });

      // if (last && isNearAndRecent(last, data)) {
      //   console.log('Deduplicated location point for user', user.id);
      //   return { ok: true, deduplicated: true };
      // }
      const whoCanSeeLocation =
        await this.visibilityService.getVisibleToUserIds(user);

      const location = await this.historyRepo.save({
        ...data,
        userId: user.id,
        timestamp: new Date(data.timestamp),
        whoCanSeeLocation,
      });

      const updateResult = await this.memberRepo.update(
        { userId: user.id },
        {
          latitude: data.latitude,
          longitude: data.longitude,
          locationTimestamp: new Date(data.timestamp),
          accuracy: data.accuracy,
          speed: data.speed,
          heading: data.heading,
          lastSeen: new Date(),
          latestLocationId: location.id,
        },
      );

      return { message: 'Location reported successfully' };
    } catch (error) {
      throw new InternalServerErrorException('Could not report location');
    }
  }

  async getFamilyLocations(familyId: string, user: User) {
    return this.memberRepo
      .createQueryBuilder('member')
      .leftJoinAndSelect('member.user', 'user')
      .leftJoinAndSelect('member.latestLocation', 'latestLocation')
      .where('member.familyId = :familyId', { familyId })
      .andWhere(
        ":userId = ANY(string_to_array(latestLocation.whoCanSeeLocation, ','))",
        {
          userId: user.id,
        },
      )
      .getMany();
  }

  async getUserLocationHistory(
    userId: string,
    params: {
      startDate?: string;
      endDate?: string;
      limit?: number;
    },
  ) {
    const { startDate, endDate, limit } = params;
    console.log('[getUserLocationHistory] Params:', {
      startDate,
      endDate,
      limit,
      userId,
    });

    const values: any[] = [userId];
    let query = `
    SELECT DISTINCT ON (latitude, longitude) *
    FROM location_history
    WHERE "user_id" = $1
  `;

    if (startDate) {
      query += ` AND timestamp >= $${values.length + 1}`;
      values.push(new Date(startDate).toISOString());
    }

    if (endDate) {
      const endInclusive = new Date(endDate);
      endInclusive.setDate(endInclusive.getDate() + 1);
      query += ` AND timestamp < $${values.length + 1}`;
      values.push(endInclusive.toISOString());
    }

    query += `
    ORDER BY latitude, longitude, timestamp DESC
  `;

    if (limit) {
      query += ` LIMIT $${values.length + 1}`;
      values.push(limit);
    }

    const result = await this.historyRepo.query(query, values);
    console.log('[getUserLocationHistory] Distinct results:', result.length);
    return result;
  }

  async updateBatteryLevel(user: User, level: number) {
    const member = await this.memberRepo.findOne({
      where: { userId: user.id },
      relations: ['latestLocation'],
    });

    if (!member) {
      return;
    }

    await this.memberRepo.update({ userId: user.id }, { batteryLevel: level });

    const notificationsEnabled = user.privacySettings?.notificationsEnabled;
    const notifyLowBattery = user.privacySettings?.notifyLowBattery;

    if (!notificationsEnabled || !notifyLowBattery) {
      await this.memberRepo.update({ userId: user.id }, { batteryLevel: null });
      return;
    }

    if (level >= 30) {
      return;
    }

    if (!member.latestLocation) {
      return;
    }

    const lastAlert = await this.alertRepo.findOne({
      where: {
        userId: user.id,
        type: 'low_battery',
      },
      order: { locationTimestamp: 'DESC' },
    });

    if (
      lastAlert &&
      lastAlert.batteryLevel !== undefined &&
      lastAlert.batteryLevel !== null
    ) {
      const lastLevel = lastAlert.batteryLevel;
      const delta = Math.abs(lastLevel - level);

      if (delta < 10) {
        return;
      }
    }

    const location = member.latestLocation;

    const alert = this.alertRepo.create({
      type: 'low_battery',
      userId: user.id,
      familyId: member.familyId,
      message: `User ${user.name} has low battery: ${level}%`,
      latitude: location.latitude,
      longitude: location.longitude,
      accuracy: location.accuracy,
      speed: location.speed,
      heading: location.heading,
      locationTimestamp: location.timestamp,
      batteryLevel: level,
    });

    const alertDb = await this.alertRepo.save(alert);
    await this.notificationService.sendNotificationForFamily(
      user.id,
      alert.message,
    );
    return alertDb;
  }
}
