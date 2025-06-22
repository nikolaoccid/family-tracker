import { Injectable } from '@nestjs/common';
import { StreamChat } from 'stream-chat';
import { Config } from '../utils/config.service';
import { InjectRepository } from '@nestjs/typeorm';
import { FamilyMember } from '../entitites/family-member.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ChatService {
  private streamChat: StreamChat;

  constructor(
    private config: Config,
    @InjectRepository(FamilyMember)
    private readonly memberRepo: Repository<FamilyMember>,
  ) {
    this.streamChat = StreamChat.getInstance(
      this.config.streamApiKey() ?? '',
      this.config.streamApiSecret() ?? '',
    );
  }

  generateUserToken(userId: string) {
    console.log('Generating token for user:', userId);
    void this.upsertFamilyMembers(userId);
    return this.streamChat.createToken(userId);
  }

  async upsertFamilyMembers(userId: string) {
    console.log('Upserting family members for user:', userId);
    const familyMember = await this.memberRepo.findOne({
      where: { userId },
    });
    if (!familyMember) {
      throw new Error('Family member not found');
    }
    const familyMembers = await this.memberRepo.find({
      where: { familyId: familyMember.familyId },
    });
    console.log(
      'Found family members:',
      familyMembers.map((m) => m.id),
    );

    const res = await this.streamChat.upsertUsers(
      familyMembers.map((member) => ({
        id: member.userId!,
        name: member.user?.name,
      })),
    );
    console.log('Stream users upserted:', res);
  }
}
