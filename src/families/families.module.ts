import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MailModule } from '../mailer';
import { UsersModule } from '../users';
import { Family } from './entities/family.entity';
import { FamilyMember } from './entities/family-member.entity';
import { FamiliesController } from './families.controller';
import { FamiliesService } from './families.service';
import { FamilyInvitesService } from './family-invites.service';

@Module({
  imports: [TypeOrmModule.forFeature([Family, FamilyMember]), MailModule, UsersModule],
  controllers: [FamiliesController],
  providers: [FamiliesService, FamilyInvitesService],
  exports: [FamiliesService],
})
export class FamiliesModule {}
