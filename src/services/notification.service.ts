import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LocationHistory } from '../entitites/location-history.entity';
import { FamilyMember } from '../entitites/family-member.entity';
import { LocationDto } from '../models/location.model';
import { Family } from '../entitites/family.entity';
import { SafeZone } from '../entitites/safe-zone.entity';
import { calculateDistance } from '../utils/calculateDistance';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(SafeZone)
    private readonly safeZoneRepo: Repository<SafeZone>,

    @InjectRepository(FamilyMember)
    private readonly memberRepo: Repository<FamilyMember>,

    @InjectRepository(Family)
    private readonly familyRepo: Repository<Family>,
  ) {}

  async generateAlerts(userId: string, location: LocationDto) {
    const familyMember = await this.memberRepo.findOne({
      where: { userId: userId },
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

    const activeZones = eligibleSafeZones.filter((zone) => {
      const distance = calculateDistance(
        location.latitude,
        location.longitude,
        zone.centerLatitude,
        zone.centerLongitude,
      );
      console.log(
        `Checking zone ${zone.id}: distance = ${distance} km, radius = ${zone.radius / 1000} km`,
      );
      return distance <= zone.radius / 1000; // Convert radius to kilometers
    });
    // console.log('eligibleSafeZones', eligibleSafeZones);
    // console.log('activeZones', activeZones);
    return activeZones; // Return or handle active zones as needed
  }
}
