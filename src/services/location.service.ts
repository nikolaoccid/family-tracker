import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LocationHistory } from '../entitites/location-history.entity';
import { FamilyMember } from '../entitites/family-member.entity';
import { LocationDto } from '../models/location.model';

@Injectable()
export class LocationService {
  constructor(
    @InjectRepository(LocationHistory)
    private readonly historyRepo: Repository<LocationHistory>,

    @InjectRepository(FamilyMember)
    private readonly memberRepo: Repository<FamilyMember>,
  ) {}

  async reportLocation(userId: string, data: LocationDto) {
    await this.historyRepo.save({
      ...data,
      userId,
      timestamp: new Date(data.timestamp),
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
      },
    );
    return { message: 'Location reported successfully' };
  }

  async getFamilyLocations(familyId: string) {
    return await this.memberRepo.find({
      where: { familyId },
      relations: ['user'],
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

    if (params.startDate)
      qb.andWhere('loc.timestamp >= :startDate', {
        startDate: params.startDate,
      });
    if (params.endDate)
      qb.andWhere('loc.timestamp <= :endDate', { endDate: params.endDate });

    qb.orderBy('loc.timestamp', 'DESC');

    if (params.limit) qb.limit(params.limit);

    return qb.getMany();
  }

  async updateBatteryLevel(userId: string, level: number) {
    return this.memberRepo.update({ userId }, { batteryLevel: level });
  }
}
