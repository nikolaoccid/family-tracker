import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SafeZone } from '../entitites/safe-zone.entity';
import { ZoneAnalytics } from '../entitites/zone-analytics.entity';

export interface TimeByDay {
  date: string;
  minutes: number;
}

@Injectable()
export class SafeZoneService {
  constructor(
    @InjectRepository(SafeZone)
    private readonly safeZoneRepo: Repository<SafeZone>,
    @InjectRepository(ZoneAnalytics)
    private readonly zoneAnalyticsRepo: Repository<ZoneAnalytics>,
  ) {}

  async getFamilyZones(familyId: string) {
    return await this.safeZoneRepo.find({ where: { familyId } });
  }

  getSafeZone(id: string) {
    return this.safeZoneRepo.findOne({ where: { id } });
  }

  async create(dto: Partial<SafeZone>) {
    const zone = this.safeZoneRepo.create(dto);
    return await this.safeZoneRepo.save(zone);
  }

  async update(id: string, dto: Partial<SafeZone>) {
    await this.safeZoneRepo.update(id, dto);
    return await this.safeZoneRepo.findOne({ where: { id: id } });
  }

  delete(id: string) {
    return this.safeZoneRepo.delete(id);
  }

  toggleStatus(id: string, isActive: boolean) {
    return this.safeZoneRepo.update(id, { isActive });
  }

  // async computeZoneAnalytics(zoneId: string, userId: string) {
  //   const analytics = await this.zoneAnalyticsRepo.findOne({
  //     where: { zoneId, userId },
  //     relations: ['visits'],
  //   });
  //
  //   if (!analytics) return { message: 'No analytics found for this zone/user' };
  //
  //   const totalTimeSpent = analytics.visits.reduce(
  //     (acc, v) => acc + (v.duration ?? 0),
  //     0,
  //   );
  //
  //   const timeByDay = analytics.visits.reduce((acc: TimeByDay[], v) => {
  //     const date = v.entryTime.split('T')[0];
  //     const minutes = v.duration ?? 0;
  //     const existing = acc.find((t) => t.date === date);
  //     if (existing) existing.minutes += minutes;
  //     else acc.push({ date, minutes });
  //     return acc;
  //   }, []);
  //
  //   return {
  //     zoneId,
  //     userId,
  //     zoneName: analytics.zoneName,
  //     totalTimeSpent,
  //     visits: analytics.visits,
  //     timeByDay,
  //   };
  // }
}
