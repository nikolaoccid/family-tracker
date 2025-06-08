import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { PrivacySettings } from '../entitites/privacy-settings.entity';
import { SharingSchedule } from '../entitites/sharing-schedule.entity';
import { UpdatePrivacySettingsDto } from '../models/privacy-settings.model';
import { toEntity } from '../utils/privacy-settings.mapper';

@Injectable()
export class PrivacySettingsService {
  constructor(
    @InjectRepository(PrivacySettings)
    private readonly privacyRepo: Repository<PrivacySettings>,

    @InjectRepository(SharingSchedule)
    private readonly scheduleRepo: Repository<SharingSchedule>,
  ) {}

  async getPrivacySettingsByUserId(userId: string): Promise<PrivacySettings> {
    const settings = await this.privacyRepo.findOne({
      where: { user: { id: userId } },
      relations: ['schedules'],
    });

    if (!settings) {
      throw new NotFoundException('Privacy settings not found');
    }

    return settings;
  }

  async updatePrivacySettings(
    userId: string,
    dto: UpdatePrivacySettingsDto,
  ): Promise<PrivacySettings> {
    console.log('Updating privacy settings for user:', userId);

    let settings = await this.privacyRepo.findOne({
      where: { user: { id: userId } },
      relations: ['schedules'],
    });

    if (!settings) {
      console.log('No existing settings found, creating new.');
      settings = this.privacyRepo.create({ user: { id: userId } as User });
    } else {
      console.log('Existing settings found:', settings.id);
    }

    Object.assign(settings, toEntity(dto));

    // Delete previous schedules
    if (settings.id) {
      console.log('Deleting old schedules for settings:', settings.id);
      await this.scheduleRepo.delete({ privacySettings: { id: settings.id } });
    }

    settings.schedules = dto.schedules.map(({ id, ...s }) =>
      this.scheduleRepo.create({
        ...s,
        user: { id: userId } as User,
      }),
    );

    const saved = await this.privacyRepo.save(settings);
    console.log('Privacy settings saved:', saved.id);
    return saved;
  }
}
