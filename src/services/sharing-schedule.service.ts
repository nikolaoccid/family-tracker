import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SharingSchedule } from '../entitites/sharing-schedule.entity';
import { CreateSharingScheduleModel } from '../models/create-sharing-schedule.model';
import { User } from '../users/user.entity';

@Injectable()
export class SharingScheduleService {
  constructor(
    @InjectRepository(SharingSchedule)
    private sharingScheduleRepository: Repository<SharingSchedule>,
  ) {}

  async create(
    createDto: CreateSharingScheduleModel,
    user: User,
  ): Promise<SharingSchedule> {
    const schedule = this.sharingScheduleRepository.create({
      ...createDto,
      user,
    });
    return this.sharingScheduleRepository.save(schedule);
  }

  async findAll(user: User): Promise<SharingSchedule[]> {
    return this.sharingScheduleRepository.find({
      where: { user: { id: user.id } },
    });
  }

  async findOne(id: string, user: User): Promise<SharingSchedule> {
    const schedule = await this.sharingScheduleRepository.findOne({
      where: { id, user: { id: user.id } },
    });

    if (!schedule) {
      throw new NotFoundException('Sharing schedule not found');
    }

    return schedule;
  }

  async update(
    id: string,
    updateDto: Partial<CreateSharingScheduleModel>,
    user: User,
  ): Promise<SharingSchedule> {
    const schedule = await this.findOne(id, user);
    Object.assign(schedule, updateDto);
    return this.sharingScheduleRepository.save(schedule);
  }

  async remove(id: string, user: User): Promise<void> {
    const schedule = await this.findOne(id, user);
    await this.sharingScheduleRepository.remove(schedule);
  }
}
