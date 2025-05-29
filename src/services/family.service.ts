import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Family } from '../entitites/family.entity';
import { FamilyMember } from '../entitites/family-member.entity';
import { CreateFamilyDto, UpdateFamilyDto } from '../models/family.model';
import { mapFamilyMemberToDto } from '../utils/mapFamilyMemberToDto';
import { MailService } from '../mailer/mail.service';
import { MailJwtService } from '../mailer/mail-jwt.service';

@Injectable()
export class FamilyService {
  constructor(
    @InjectRepository(Family)
    private readonly familyRepo: Repository<Family>,

    @InjectRepository(FamilyMember)
    private readonly memberRepo: Repository<FamilyMember>,
    private readonly mailService: MailService,
    private readonly mailJwtService: MailJwtService,
  ) {}

  async getFamily(familyId: string, userId?: string) {
    const userFamilyMember = await this.memberRepo
      .createQueryBuilder('member')
      .where('member.familyId = :familyId', { familyId })
      .orWhere('member.userId = :userId', { userId })
      .getOne();

    console.log('member', userFamilyMember);
    const family = await this.familyRepo.findOne({
      where: { id: userFamilyMember ? userFamilyMember.familyId : familyId },
    });

    const familyMembers = await this.memberRepo.find({
      where: { familyId: family ? family.id : familyId },
      relations: ['user'],
    });

    if (family && familyMembers) {
      family.members = familyMembers.map(mapFamilyMemberToDto);
    }

    return family;
  }

  async createFamily(dto: CreateFamilyDto, userId: string) {
    const family = this.familyRepo.create({ ...dto, ownerId: userId });
    console.log('family', family);

    const fam = await this.familyRepo.save(family);
    console.log('fam', fam);

    const member = this.memberRepo.create({
      familyId: family.id,
      userId,
      role: 'admin',
      isSharing: true,
    });

    await this.memberRepo.save(member);

    const familyMembers = await this.memberRepo.findBy({ familyId: family.id });
    console.log('family members', familyMembers);
    family.members = familyMembers ?? [];

    console.log('family with members', family);

    return family;
  }

  async updateFamily(familyId: string, dto: UpdateFamilyDto) {
    await this.familyRepo.update(familyId, dto);
    return this.getFamily(familyId);
  }

  async deleteFamily(familyId: string) {
    console.log('delete family', familyId);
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
    if (userId.includes('@')) {
      await this.memberRepo.delete({ familyId, invitedEmail: userId });
    } else {
      await this.memberRepo.delete({ familyId, userId });
    }
    return await this.getFamily(familyId);
  }

  async updateRole(familyId: string, userId: string, role: 'admin' | 'member') {
    return this.memberRepo.update({ familyId, userId }, { role: role });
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
      console.log('token', token);
      console.log('family', family);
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
      const token = this.mailJwtService.verifyFamilyInvite(inviteToken);
      const family = await this.familyRepo.findOneBy({ id: token.familyId });
      const familyMember = await this.memberRepo.findOne({
        where: { invitedEmail: token.userId },
      });

      if (!familyMember) {
        throw new NotFoundException('Invalid token');
      }
      await this.memberRepo.update(familyMember.id, {
        userId: userId,
        invitedEmail: undefined,
      });
    } catch (e) {
      throw new NotFoundException('Invalid invite token');
    }
  }
}
