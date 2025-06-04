import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { FamilyMember } from '../entitites/family-member.entity';
import { LocationDto } from '../models/location.model';
import { Family } from '../entitites/family.entity';
import { SafeZone } from '../entitites/safe-zone.entity';
import { calculateDistance } from '../utils/calculateDistance';
import { Alert } from '../entitites/alert.entity';
import { User } from '../users/user.entity';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(SafeZone)
    private readonly safeZoneRepo: Repository<SafeZone>,
    @InjectRepository(FamilyMember)
    private readonly memberRepo: Repository<FamilyMember>,
    @InjectRepository(Family)
    private readonly familyRepo: Repository<Family>,
    @InjectRepository(Alert)
    private readonly alertRepo: Repository<Alert>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async generateChangedZones(userId: string, location: LocationDto) {
    const familyMember = await this.memberRepo.findOne({
      where: { userId },
    });

    if (!familyMember) {
      throw new Error('Family member not found');
    }

    const familySafeZones = await this.safeZoneRepo.find({
      where: { familyId: familyMember.familyId },
    });

    const eligibleSafeZones = familySafeZones.filter(
      (zone) => zone.isActive && zone.membersToTrack.includes(userId),
    );

    const activeZonesForLocation = eligibleSafeZones.filter((zone) => {
      const distance = calculateDistance(
        location.latitude,
        location.longitude,
        zone.centerLatitude,
        zone.centerLongitude,
      );
      return distance <= zone.radius / 1000;
    });
    // console.log(
    //   'activeZonesForLocation:',
    //   activeZonesForLocation.map((z) => z.name),
    // );

    // FETCH previous active zones by IDs
    const prevActiveZones: SafeZone[] = await this.safeZoneRepo.findByIds(
      familyMember.activeZones || [],
    );

    const zonesLeft = prevActiveZones.filter(
      (prev) => !activeZonesForLocation.find((curr) => curr.id === prev.id),
    );

    const zonesEntered = activeZonesForLocation.filter(
      (curr) => !prevActiveZones.find((prev) => prev.id === curr.id),
    );

    // console.log(
    //   'prevActiveZones:',
    //   prevActiveZones.map((z) => z.name),
    // );
    // console.log(
    //   'Zones left:',
    //   zonesLeft.map((z) => z.name),
    // );
    // console.log(
    //   'Zones entered:',
    //   zonesEntered.map((z) => z.name),
    // );

    // Update member's active zone ID array
    familyMember.activeZones = activeZonesForLocation.map((z) => z.id);
    await this.memberRepo.save(familyMember);

    return {
      entered: zonesEntered,
      left: zonesLeft,
      current: activeZonesForLocation,
    };
  }

  async shouldGenerateNotifications(
    userId: string,
    location: LocationDto,
  ): Promise<boolean> {
    const familyMember = await this.memberRepo.findOne({
      where: { userId },
    });

    const shouldGenerate =
      familyMember?.longitude !== location.longitude ||
      familyMember?.latitude !== location.latitude;

    console.log('shouldGenerateNotifications:', shouldGenerate);
    return shouldGenerate;
  }
  async generateInAppNotifications(userId: string, location: LocationDto) {
    const { entered, left } = await this.generateChangedZones(userId, location);

    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) throw new Error('User not found');

    const familyMember = await this.memberRepo.findOne({
      where: { userId },
      relations: ['family'],
    });
    if (!familyMember) throw new Error('Family member not found');

    const alerts: Alert[] = [];

    for (const zone of entered) {
      const alert: Alert = this.alertRepo.create({
        type: 'zone_entry',
        userId,
        familyId: familyMember.familyId,
        message: `User ${user.name} entered zone: ${zone.name}`,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
        speed: location.speed,
        heading: location.heading,
        locationTimestamp: new Date(location.timestamp),
      });
      alerts.push(alert);
    }

    for (const zone of left) {
      const alert: Alert = this.alertRepo.create({
        type: 'zone_exit',
        userId,
        familyId: familyMember.familyId,
        message: `User ${user.name} left zone: ${zone.name}`,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
        speed: location.speed,
        heading: location.heading,
        locationTimestamp: new Date(location.timestamp),
      });
      alerts.push(alert);
    }

    if (alerts.length > 0) {
      await this.alertRepo.save(alerts);
    }
    console.log('about to send expo notifications for alerts:', alerts);
    if (await this.shouldGenerateNotifications(userId, location)) {
      await this.sendExpoNotifications(
        familyMember.id,
        familyMember.familyId,
        alerts,
      );
    }
    return alerts;
  }

  async sendExpoNotifications(
    sendingUserId: string,
    familyId: string,
    alerts: Alert[],
  ) {
    const familyMembers = await this.memberRepo.find({
      where: { familyId, user: Not(sendingUserId) },
    });
    await Promise.all(
      alerts.map((alert) =>
        this.sendNotification(familyMembers, 'New alert', alert.message),
      ),
    );
  }

  async sendNotification(
    familyMembers: FamilyMember[],
    title: string,
    body: string,
  ) {
    const familyMemberExpoTokens = familyMembers
      .flatMap((member) => member.pushTokens || [])
      .filter(
        (token) =>
          typeof token === 'string' && token.startsWith('ExponentPushToken'),
      );
    console.log('familyMemberExpoTokens:', familyMemberExpoTokens);
    const res = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: familyMemberExpoTokens,
        sound: 'default',
        title,
        body,
      }),
    });
    console.log('expo notification send res', res);
  }
}
