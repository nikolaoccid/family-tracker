import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LocationHistory } from '../entitites/location-history.entity';
import { FamilyMember } from '../entitites/family-member.entity';
import { LocationDto } from '../models/location.model';
import { LocationVisibilityService } from './location-visibility.service';

@Injectable()
export class LocationService {
  constructor(
    @InjectRepository(LocationHistory)
    private readonly historyRepo: Repository<LocationHistory>,

    @InjectRepository(FamilyMember)
    private readonly memberRepo: Repository<FamilyMember>,

    private readonly visibilityService: LocationVisibilityService,
  ) {}

  async reportLocation(userId: string, data: LocationDto) {
    const whoCanSeeLocation =
      await this.visibilityService.getVisibleToUserIds(userId);

    console.log('whoCanSeeLocation:', whoCanSeeLocation);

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

  async getFamilyLocations(familyId: string) {
    return this.memberRepo.find({
      where: { familyId },
      relations: ['user', 'latestLocation'],
    });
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

  async updateBatteryLevel(userId: string, level: number) {
    return this.memberRepo.update({ userId }, { batteryLevel: level });
  }
}
