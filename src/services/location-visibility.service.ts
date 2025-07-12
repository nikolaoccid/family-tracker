import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PrivacySettings } from '../entitites/privacy-settings.entity';
import { Repository } from 'typeorm';
import * as moment from 'moment';
import { User } from '../users/user.entity';
import { DayOfWeek } from '../entitites/sharing-schedule.entity';

@Injectable()
export class LocationVisibilityService {
  constructor(
    @InjectRepository(PrivacySettings)
    private readonly privacyRepo: Repository<PrivacySettings>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async getVisibleToUserIds(userId: string): Promise<string[]> {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: [
        'familyMemberships',
        'familyMemberships.family',
        'familyMemberships.family.members',
        'familyMemberships.family.members.user',
      ],
    });

    if (!user || !user.familyMemberships.find((fm) => fm.family.id)) return [];

    const privacy = await this.privacyRepo.findOne({
      where: { user: { id: userId } },
      relations: ['schedules'],
    });

    if (!privacy || !privacy.locationSharingEnabled) return [];

    const now = moment();
    const today = now.format('dddd').toLowerCase(); // e.g. 'monday'
    const currentTime = now.format('HH:mm');

    const isScheduleActive = privacy.schedules.some((schedule) => {
      if (!schedule.enabled) return false;
      if (!schedule.days.includes(today as DayOfWeek)) return false;
      return (
        currentTime >= schedule.startTime && currentTime <= schedule.endTime
      );
    });

    const familyMemberIds =
      user.familyMemberships?.[0]?.family?.members
        ?.filter((member) => member.userId !== null && member.userId !== userId)
        .map((member) => member.userId as string) ?? [];

    let visibleIds: string[];

    if (isScheduleActive) {
      visibleIds = familyMemberIds;
    } else {
      switch (privacy.visibleTo) {
        case 'none':
          visibleIds = [];
          break;
        case 'selected':
          visibleIds = privacy.selectedMembers;
          break;
        case 'all':
          visibleIds = familyMemberIds;
          break;
        default:
          visibleIds = [];
      }
    }

    if (!visibleIds.includes(userId)) {
      visibleIds.push(userId);
    }

    return visibleIds;
  }
}
