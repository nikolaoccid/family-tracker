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
}
