import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Family } from '../entitites/family.entity';
import { FamilyMember } from '../entitites/family-member.entity';
import { CreateFamilyDto, UpdateFamilyDto } from '../models/family.model';
import { family } from '../mock/data';
import { User } from '../users/user.entity';
import { mapFamilyMemberToDto } from '../utils/mapFamilyMemberToDto';

@Injectable()
export class FamilyService {
  constructor(
    @InjectRepository(Family)
    private readonly familyRepo: Repository<Family>,

    @InjectRepository(FamilyMember)
    private readonly memberRepo: Repository<FamilyMember>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async getFamily(familyId: string, userId?: string) {
    const member = await this.memberRepo
      .createQueryBuilder('member')
      .where('member.familyId = :familyId', { familyId })
      .orWhere('member.userId = :userId', { userId })
      .getOne();

    const res = await this.familyRepo.findOne({
      where: { id: familyId },
    });

    const familyMembers = await this.memberRepo.find({
      where: { familyId },
      relations: ['user'],
    });

    if (res && familyMembers) {
      res.members = familyMembers.map(mapFamilyMemberToDto);
    }

    console.log('familymembers', familyMembers);
    console.log('res', res);
    return res;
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

  async removeMember(familyId: string, userId: string) {
    return this.memberRepo.delete({ familyId, userId });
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
}
