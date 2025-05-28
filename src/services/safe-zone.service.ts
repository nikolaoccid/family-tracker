import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SafeZone } from '../entitites/safe-zone.entity';

@Injectable()
export class SafeZoneService {
  constructor(
    @InjectRepository(SafeZone)
    private readonly safeZoneRepo: Repository<SafeZone>,
  ) {}

  getFamilyZones(familyId: string) {
    return this.safeZoneRepo.find({ where: { familyId } });
  }

  getSafeZone(id: string) {
    return this.safeZoneRepo.findOne({ where: { id } });
  }

  create(dto: Partial<SafeZone>) {
    const zone = this.safeZoneRepo.create(dto);
    return this.safeZoneRepo.save(zone);
  }

  update(id: string, dto: Partial<SafeZone>) {
    return this.safeZoneRepo.update(id, dto);
  }

  delete(id: string) {
    return this.safeZoneRepo.delete(id);
  }

  toggleStatus(id: string, isActive: boolean) {
    return this.safeZoneRepo.update(id, { isActive });
  }
}
