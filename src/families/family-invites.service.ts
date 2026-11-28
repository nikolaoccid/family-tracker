import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ForbiddenError, NotFoundError } from '../common/errors/domain-error';
import { MailTokenService } from '../mailer';
import { UsersService } from '../users';
import { inviteIsFor } from './domain/invite';
import { Family } from './entities/family.entity';
import { FamilyMember } from './entities/family-member.entity';

const invalidInvite = () => new NotFoundError('INVITE_INVALID', 'Invalid invite token');

@Injectable()
export class FamilyInvitesService {
  constructor(
    @InjectRepository(Family) private readonly families: Repository<Family>,
    @InjectRepository(FamilyMember) private readonly members: Repository<FamilyMember>,
    private readonly mailTokens: MailTokenService,
    private readonly users: UsersService,
  ) {}

  async verifyInvite(inviteToken: string) {
    const claims = this.readInvite(inviteToken);
    const family = await this.families.findOneBy({ id: claims.familyId });
    if (!family) throw invalidInvite();
    return {
      familyId: family.id,
      familyName: family.name,
      inviteeMail: claims.userId,
      expiresAt: claims.expiresAt,
    };
  }

  async acceptInvite(inviteToken: string, userId: string) {
    const claims = this.readInvite(inviteToken);
    const user = await this.users.requireById(userId);
    if (!inviteIsFor(claims.userId, user.email)) {
      throw new ForbiddenError('INVITE_FOR_OTHER_USER', 'This invitation was sent to a different email address');
    }
    const invite = await this.pendingInvite(claims);
    return this.members.update(invite.id, { userId, invitedEmail: null });
  }

  async rejectInvite(inviteToken: string) {
    const invite = await this.pendingInvite(this.readInvite(inviteToken));
    return this.members.delete(invite.id);
  }

  private async pendingInvite(claims: { familyId: string; userId: string }) {
    const invite = await this.members.findOneBy({ familyId: claims.familyId, invitedEmail: claims.userId });
    if (!invite) throw invalidInvite();
    return invite;
  }

  private readInvite(token: string) {
    try {
      return this.mailTokens.verifyFamilyInvite(token);
    } catch {
      throw invalidInvite();
    }
  }
}
