import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LocationHistory } from '../entitites/location-history.entity';
import { FamilyMember } from '../entitites/family-member.entity';
import { LocationDto } from '../models/location.model';
import { LocationVisibilityService } from './location-visibility.service';
import { User } from '../users/user.entity';
import { Alert } from '../entitites/alert.entity';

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
  ) {}

  async reportLocation(userId: string, data: LocationDto) {
    const whoCanSeeLocation =
      await this.visibilityService.getVisibleToUserIds(userId);

    const location = await this.historyRepo.save({
      ...data,
      userId,
      timestamp: new Date(data.timestamp),
      whoCanSeeLocation,
    });

    await this.memberRepo.update(
      { userId },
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
    const qb = this.historyRepo
      .createQueryBuilder('loc')
      .where('loc.userId = :userId', { userId });

    if (params.startDate) {
      qb.andWhere('loc.timestamp >= :startDate', {
        startDate: params.startDate,
      });
    }

    if (params.endDate) {
      qb.andWhere('loc.timestamp <= :endDate', {
        endDate: params.endDate,
      });
    }

    qb.orderBy('loc.timestamp', 'DESC');

    if (params.limit) {
      qb.limit(params.limit);
    }

    return qb.getMany();
  }

  async updateBatteryLevel(user: User, level: number) {
    console.log(
      '🔋 Updating battery level for user:',
      user.name,
      '→',
      level,
      '%',
    );

    const member = await this.memberRepo.findOne({
      where: { userId: user.id },
      relations: ['latestLocation'],
    });

    if (!member) {
      console.log('⛔ No member found for user:', user.name);
      return;
    }

    await this.memberRepo.update({ userId: user.id }, { batteryLevel: level });
    console.log('✅ Battery level updated in memberRepo for user:', user.name);

    const notificationsEnabled = user.privacySettings?.notificationsEnabled;
    const notifyLowBattery = user.privacySettings?.notifyLowBattery;

    console.log('🔔 notificationsEnabled:', notificationsEnabled);
    console.log('🔔 notifyLowBattery:', notifyLowBattery);

    if (!notificationsEnabled || !notifyLowBattery) {
      console.log(
        '⚠️ Notifications disabled → skipping alert and nulling battery level',
      );
      await this.memberRepo.update({ userId: user.id }, { batteryLevel: null });
      return;
    }

    if (level >= 30) {
      console.log(
        '📈 Battery level is above 30% →',
        level,
        '% → no alert needed',
      );
      return;
    }

    if (!member.latestLocation) {
      console.log('📍 No latest location found for user:', user.name);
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
      console.log(
        `📜 Last alert battery level: ${lastLevel}%, current level: ${level}%, delta: ${delta}%`,
      );

      if (delta < 10) {
        console.log(
          `🔁 Battery drop (${delta}%) is less than 10% since last alert → not triggering`,
        );
        return;
      }

      console.log(`📉 Battery drop (${delta}%) is ≥ 10% → triggering alert`);
    } else {
      console.log('🆕 No previous low battery alert → triggering alert');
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

    await this.alertRepo.save(alert);
    console.log(
      '🚨 Low battery alert saved for user:',
      user.name,
      '→',
      level,
      '%',
    );
  }
}
