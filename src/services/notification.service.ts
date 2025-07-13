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
import { ZoneVisit } from '../entitites/zone-visit.entity';
import { ZoneAnalytics } from '../entitites/zone-analytics.entity';
import { IsNull } from 'typeorm';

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
    @InjectRepository(ZoneVisit)
    private readonly zoneVisitRepo: Repository<ZoneVisit>,
    @InjectRepository(ZoneAnalytics)
    private readonly zoneAnalyticsRepo: Repository<ZoneAnalytics>,
  ) {}

  async generateChangedZones(userId: string, location: LocationDto) {
    const familyMember = await this.memberRepo.findOne({ where: { userId } });
    if (!familyMember) throw new Error('Family member not found');

    const zones = await this.safeZoneRepo.find({
      where: { familyId: familyMember.familyId },
    });
    const eligibleZones = zones.filter(
      (zone) => zone.isActive && zone.membersToTrack.includes(userId),
    );

    const currentZones = eligibleZones.filter((zone) => {
      const distance = calculateDistance(
        location.latitude,
        location.longitude,
        zone.centerLatitude,
        zone.centerLongitude,
      );
      return distance <= zone.radius / 1000;
    });

    const prevZones = await this.safeZoneRepo.findByIds(
      familyMember.activeZones || [],
    );

    const entered = currentZones.filter(
      (z) => !prevZones.find((p) => p.id === z.id),
    );
    const left = prevZones.filter(
      (p) => !currentZones.find((z) => z.id === p.id),
    );

    familyMember.activeZones = currentZones.map((z) => z.id);
    await this.memberRepo.save(familyMember);

    return { entered, left, current: currentZones };
  }

  async shouldGenerateNotifications(
    userId: string,
    location: LocationDto,
  ): Promise<boolean> {
    const member = await this.memberRepo.findOne({ where: { userId } });
    return (
      member?.longitude !== location.longitude ||
      member?.latitude !== location.latitude
    );
  }

  async generateInAppNotifications(userId: string, location: LocationDto) {
    const { entered, left } = await this.generateChangedZones(userId, location);
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) throw new Error('User not found');

    const member = await this.memberRepo.findOne({
      where: { userId },
      relations: ['family'],
    });
    if (!member) throw new Error('Family member not found');
    const alerts: Alert[] = [];

    for (const zone of entered) {
      await this.recordZoneEntry(user, zone, location.timestamp);

      if (
        user.privacySettings.notificationsEnabled &&
        user.privacySettings.notifyZoneEntry
      ) {
        alerts.push(
          this.alertRepo.create({
            type: 'zone_entry',
            userId,
            familyId: member.familyId,
            message: `User ${user.name} entered zone: ${zone.name}`,
            latitude: location.latitude,
            longitude: location.longitude,
            accuracy: location.accuracy,
            speed: location.speed,
            heading: location.heading,
            locationTimestamp: new Date(location.timestamp),
          }),
        );
      }
    }

    for (const zone of left) {
      await this.recordZoneExit(user, zone, location.timestamp);
      if (
        user.privacySettings.notificationsEnabled &&
        user.privacySettings.notifyZoneExit
      ) {
        alerts.push(
          this.alertRepo.create({
            type: 'zone_exit',
            userId,
            familyId: member.familyId,
            message: `User ${user.name} left zone: ${zone.name}`,
            latitude: location.latitude,
            longitude: location.longitude,
            accuracy: location.accuracy,
            speed: location.speed,
            heading: location.heading,
            locationTimestamp: new Date(location.timestamp),
          }),
        );
      }
    }

    if (alerts.length) await this.alertRepo.save(alerts);
    // await this.sendExpoNotifications(
    //   member.id,
    //   member.familyId,
    //   alerts.map((a) => a.message),
    // );
    for (const alert of alerts) {
      await this.sendNotificationForFamily(alert.userId, alert.message);
    }

    return alerts;
  }

  async sendNotificationForFamily(userId: string, body: string) {
    const member = await this.memberRepo.findOne({
      where: { userId },
      relations: ['family'],
    });
    if (!member) return;

    await this.sendExpoNotifications(userId, member.familyId, [body]);
  }

  async sendExpoNotifications(
    senderId: string,
    familyId: string,
    messages: string[],
  ) {
    const members = await this.memberRepo.find({
      where: { familyId, user: Not(senderId) },
    });
    await Promise.all(
      messages.map((message) =>
        this.sendNotification(members, 'New alert', message),
      ),
    );
  }

  async sendNotification(members: FamilyMember[], title: string, body: string) {
    const tokens = members
      .flatMap((m) => m.pushTokens || [])
      .filter(
        (t) => typeof t === 'string' && t.startsWith('ExponentPushToken'),
      );

    await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: tokens, sound: 'default', title, body }),
    });
  }

  async recordZoneEntry(user: User, zone: SafeZone, timestamp: string) {
    let analytics = await this.zoneAnalyticsRepo.findOne({
      where: { userId: user.id, zoneId: zone.id },
    });

    if (!analytics) {
      analytics = this.zoneAnalyticsRepo.create({
        userId: user.id,
        userName: user.name,
        zoneId: zone.id,
        zoneName: zone.name,
        totalTimeSpent: 0,
        timeByDay: [],
        visits: [],
      });
      analytics = await this.zoneAnalyticsRepo.save(analytics);
    }

    const entryTime = this.toValidISODate(timestamp);

    const visit = this.zoneVisitRepo.create({
      entryTime,
      analytics,
    });

    await this.zoneVisitRepo.save(visit);
  }

  async recordZoneExit(user: User, zone: SafeZone, timestamp: string) {
    const analytics = await this.zoneAnalyticsRepo.findOne({
      where: { userId: user.id, zoneId: zone.id },
    });

    if (!analytics) return;

    const visit = await this.zoneVisitRepo.findOne({
      where: {
        analytics: { id: analytics.id },
        exitTime: IsNull(),
      },
      relations: ['analytics'],
      order: { entryTime: 'DESC' },
    });

    if (!visit) return;

    const exit = new Date(timestamp);
    const entry = new Date(visit.entryTime);

    visit.exitTime = this.toValidISODate(timestamp);
    visit.duration = Math.floor((exit.getTime() - entry.getTime()) / 60000);

    await this.zoneVisitRepo.save(visit);
  }

  toValidISODate(input: string): Date {
    const timestamp = input.endsWith('Z') ? input : input + 'Z';
    const date = new Date(timestamp);

    if (isNaN(date.getTime())) {
      throw new RangeError(`Invalid timestamp: ${input}`);
    }

    return date;
  }
}
