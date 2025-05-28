import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Alert } from '../entitites/alert.entity';
import { CreateAlertDto } from '../models/alert.model';

@Injectable()
export class AlertService {
  constructor(
    @InjectRepository(Alert)
    private readonly alertRepo: Repository<Alert>,
  ) {}

  async getAlertsByFamily(familyId: string): Promise<Alert[]> {
    return this.alertRepo
      .createQueryBuilder('alert')
      .innerJoinAndSelect('alert.user', 'user')
      .innerJoin(
        'family_members',
        'fm',
        'fm.userId = user.id AND fm.familyId = :familyId',
        { familyId },
      )
      .getMany();
  }

  async createAlert(userId: string, dto: CreateAlertDto) {
    const alert = this.alertRepo.create({
      ...dto,
      userId,
      timestamp: new Date(),
    });
    return this.alertRepo.save(alert);
  }

  async markAsRead(alertId: string) {
    return this.alertRepo.update(alertId, { read: true });
  }

  async deleteAlert(alertId: string) {
    return this.alertRepo.delete(alertId);
  }
}
