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

  async getVisibleToUserIds(user: User): Promise<string[]> {
    const fullUser = await this.userRepo.findOne({
      where: { id: user.id },
      relations: [
        'familyMemberships',
        'familyMemberships.family',
        'familyMemberships.family.members',
        'familyMemberships.family.members.user',
      ],
    });

    if (!fullUser) {
      // console.warn(`[Privacy] User not found: ${user.id}`);
      return [];
    }

    const memberships = fullUser.familyMemberships;
    if (!memberships.length || !memberships[0].family?.id) {
      return [];
    }

    const privacy = await this.privacyRepo.findOne({
      where: { user: { id: user.id } },
      relations: ['schedules'],
    });

    if (!privacy) {
      return [];
    }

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

    if (!isScheduleActive && !privacy.locationSharingEnabled) {
      return [];
    }

    const familyMemberIds =
      memberships[0].family.members
        .filter((member) => member.userId && member.userId !== user.id)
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

    if (!visibleIds.includes(user.id)) {
      visibleIds.push(user.id);
    }

    return visibleIds;
  }
}
