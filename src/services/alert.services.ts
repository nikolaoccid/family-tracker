import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Alert } from '../entitites/alert.entity';
import { CreateAlertDto } from '../models/alert.model';
import { Not } from 'typeorm';
import { MoreThan } from 'typeorm';

@Injectable()
export class AlertService {
  constructor(
    @InjectRepository(Alert)
    private readonly alertRepo: Repository<Alert>,
  ) {}

  async getAlertsByFamilyForUser(
    familyId: string,
    userId: string,
  ): Promise<Alert[]> {
    // return await this.alertRepo.find({
    //   where: { familyId, userId: Not(userId) },
    //   order: { locationTimestamp: 'DESC' },
    // });

    const res = await this.alertRepo
      .createQueryBuilder('alert')
      .where('alert.familyId = :familyId', { familyId })
      .andWhere('alert.userId != :userId', { userId })
      .addSelect(
        `CASE 
      WHEN alert.locationTimestamp IS NOT NULL 
      AND alert.locationTimestamp < NOW() - INTERVAL '24 HOURS' 
      THEN true 
      ELSE false 
    END`,
        'read',
      )
      .orderBy('alert.locationTimestamp', 'DESC')
      .getRawAndEntities();
    return res.entities;
  }

  async createAlert(userId: string, dto: CreateAlertDto) {
    console.log('Creating alert for user:', userId);
    console.log('Alert body:', dto);
    const alert = this.alertRepo.create({
      ...dto,
      userId,
      timestamp: new Date(),
    });
    return this.alertRepo.save(alert);
  }

  async deleteAlert(alertId: string) {
    return this.alertRepo.delete(alertId);
  }
}
