import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { HashService } from './hash.service';
import { User } from './user.entity';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { MailModule } from '../mailer/mail.module';
import { AuthModule } from '../auth/auth.module';
import { Family } from '../entitites/family.entity';
import { FamilyMember } from '../entitites/family-member.entity';
import { SafeZone } from '../entitites/safe-zone.entity';
import { Alert } from '../entitites/alert.entity';
import { LocationHistory } from '../entitites/location-history.entity';
import { PrivacySettings } from '../entitites/privacy-settings.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Family,
      FamilyMember,
      SafeZone,
      Alert,
      LocationHistory,
      PrivacySettings,
    ]),
    forwardRef(() => MailModule),
    forwardRef(() => AuthModule),
  ],
  controllers: [UsersController],
  providers: [UsersService, HashService],
  exports: [UsersService],
})
export class UsersModule {}
