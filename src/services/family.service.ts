import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Family } from '../entitites/family.entity';
import { FamilyMember } from '../entitites/family-member.entity';
import { CreateFamilyDto, UpdateFamilyDto } from '../models/family.model';
import { mapFamilyMemberToDto } from '../utils/mapFamilyMemberToDto';
import { MailService } from '../mailer/mail.service';
import { MailJwtService } from '../mailer/mail-jwt.service';
import { User } from '../users/user.entity';
import { LocationHistory } from '../entitites/location-history.entity';
import { assertCanManageMembers } from '../utils';

@Injectable()
export class FamilyService {
  constructor(
    @InjectRepository(Family)
    private readonly familyRepo: Repository<Family>,
    @InjectRepository(LocationHistory)
    private locationRepo: Repository<LocationHistory>,
    @InjectRepository(FamilyMember)
    private readonly memberRepo: Repository<FamilyMember>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly mailService: MailService,
    private readonly mailJwtService: MailJwtService,
  ) {}

  async getFamily(familyId: string, userId?: string) {
    const userFamilyMember = await this.memberRepo
      .createQueryBuilder('member')
      .where('member.familyId = :familyId', { familyId })
      .orWhere('member.userId = :userId', { userId })
      .getOne();

    const family = await this.familyRepo.findOne({
      where: { id: userFamilyMember ? userFamilyMember.familyId : familyId },
    });

    if (!family) return null;

    const familyMembers = await this.memberRepo.find({
      where: { familyId: family.id },
      relations: ['user'],
    });

    const memberDTOs = await Promise.all(
      familyMembers.map(async (member) => {
        const latestLocation = await this.locationRepo
          .createQueryBuilder('location')
          .where('location.userId = :userId', { userId: member?.user?.id })
          .orderBy('location.timestamp', 'DESC')
          .getOne();

        const canSee =
          latestLocation?.whoCanSeeLocation?.includes(userId || '') ?? false;

        return mapFamilyMemberToDto(member, canSee ? latestLocation : null);
      }),
    );

    family.members = memberDTOs;
    return family;
  }

  async createFamily(dto: CreateFamilyDto, userId: string) {
    const family = this.familyRepo.create({ ...dto, ownerId: userId });
    await this.familyRepo.save(family);

    const member = this.memberRepo.create({
      familyId: family.id,
      userId,
      role: 'admin',
      isSharing: true,
    });

    await this.memberRepo.save(member);

    const familyMembers = await this.memberRepo.findBy({ familyId: family.id });
    family.members = familyMembers ?? [];

    return family;
  }

  async updateFamily(familyId: string, dto: UpdateFamilyDto) {
    await this.familyRepo.update(familyId, dto);
    return await this.getFamily(familyId);
  }

  async deleteFamily(familyId: string) {
    await this.memberRepo.delete({ familyId: familyId });
    return await this.familyRepo.delete(familyId);
  }

  async addMember(
    familyId: string,
    userId: string,
    role: 'admin' | 'member' = 'member',
  ) {
    const member = this.memberRepo.create({
      familyId,
      userId,
      role: role,
    });
    return this.memberRepo.save(member);
  }

  async inviteMember(
    familyId: string,
    email: string,
    role: 'admin' | 'member' = 'member',
  ) {
    await assertCanManageMembers(this.memberRepo, email, familyId);

    const member = this.memberRepo.create({
      familyId,
      invitedEmail: email,
      role: role,
    });
    await this.memberRepo.save(member);
    if (member?.invitedEmail) {
      await this.mailService.sendFamilyInvitationEmail(
        member.invitedEmail,
        familyId,
      );
    }
    return await this.getFamily(familyId);
  }

  async removeMember(familyId: string, userId: string) {
    await assertCanManageMembers(this.memberRepo, userId, familyId);
    if (userId.includes('@')) {
      await this.memberRepo.delete({ familyId, invitedEmail: userId });
    } else {
      await this.memberRepo.delete({ familyId, userId });
    }
    return await this.getFamily(familyId);
  }

  async updateRole(familyId: string, userId: string, role: 'admin' | 'member') {
    await assertCanManageMembers(this.memberRepo, userId, familyId);

    await this.memberRepo.update({ familyId, userId }, { role: role });
    return await this.getFamily(familyId);
  }

  async toggleLocationSharing(
    familyId: string,
    userId: string,
    isSharing: boolean,
  ) {
    return this.memberRepo.update({ familyId, userId }, { isSharing });
  }

  async verifyToken(inviteToken: string) {
    try {
      const token = this.mailJwtService.verifyFamilyInvite(inviteToken);
      const family = await this.familyRepo.findOneBy({ id: token.familyId });

      if (!family || !token) {
        throw new NotFoundException('Invalid token');
      }

      return {
        familyId: family?.id,
        familyName: family?.name,
        inviteeMail: token.userId,
        expiresAt: new Date(Date.now() + 86400000).toISOString(), // 24 hours from now;
      };
    } catch (e) {
      throw new NotFoundException('Invalid invite token');
    }
  }

  async acceptToken(inviteToken: string, userId: string) {
    try {
      const user = await this.userRepo.findOneBy({ email: userId });
      const token = this.mailJwtService.verifyFamilyInvite(inviteToken);
      // const family = await this.familyRepo.findOneBy({ id: token.familyId });
      const familyMember = await this.memberRepo
        .createQueryBuilder('member')
        .where('member.invitedEmail = :invitedEmail', {
          invitedEmail: token.userId,
        })
        .orWhere('member.userId = :userId', { userId: user?.id })
        .getOne();

      if (!familyMember) {
        throw new NotFoundException('Invalid token');
      }
      return await this.memberRepo.update(familyMember.id, {
        userId: userId,
        invitedEmail: null,
      });
    } catch (e) {
      throw new NotFoundException('Invalid invite token');
    }
  }

  async rejectToken(inviteToken: string, userId: string) {
    try {
      const token = this.mailJwtService.verifyFamilyInvite(inviteToken);
      const familyMember = await this.memberRepo
        .createQueryBuilder('member')
        .where('member.invitedEmail = :invitedEmail', {
          invitedEmail: token.userId,
        })
        .getOne();

      if (!familyMember) {
        throw new NotFoundException('Invalid token');
      }
      return await this.memberRepo.delete(familyMember.id);
    } catch (e) {
      throw new NotFoundException('Invalid invite token');
    }
  }

  async registerPushToken(userId: string, token: string) {
    const member = await this.memberRepo.findOne({ where: { userId } });

    if (!member) {
      throw new Error('Family member not found');
    }

    const pushTokens = member.pushTokens || [];
    if (!pushTokens.includes(token)) {
      member.pushTokens = [token];
      await this.memberRepo.save(member);
    }
  }
}
