import { Controller, Get, Put, Body } from '@nestjs/common';
import { PrivacySettingsService } from '../services/privacy-settings.service';
import { AuthenticatedUser } from '../auth/decorators/authenticated-user.decorator';
import { User } from '../users/user.entity';
import { UpdatePrivacySettingsDto } from '../models/privacy-settings.model';

@Controller('privacy-settings')
export class PrivacySettingsController {
  constructor(
    private readonly privacySettingsService: PrivacySettingsService,
  ) {}

  @Get()
  async getSettings(@AuthenticatedUser() user: User) {
    return this.privacySettingsService.getPrivacySettingsByUserId(user.id);
  }

  @Put()
  async updateSettings(
    @AuthenticatedUser() user: User,
    @Body() dto: UpdatePrivacySettingsDto,
  ) {
    console.log('Updating privacy settings for user:', user.id);
    return this.privacySettingsService.updatePrivacySettings(user.id, dto);
  }
}
