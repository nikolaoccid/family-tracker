import { Controller, Post, Body } from '@nestjs/common';
import { AuthenticatedUser } from '../auth/decorators/authenticated-user.decorator';
import { User } from '../users/user.entity';
import { FamilyService } from '../services/family.service';

@Controller('notifications')
export class NotificationController {
  constructor(private readonly familyService: FamilyService) {}

  @Post('register')
  async registerNotifications(
    @AuthenticatedUser() user: User,
    @Body('token') token: string,
  ) {
    console.log('Registering push token for user:', user.id);
    if (!token) {
      return { message: 'Token is required' };
    }

    await this.familyService.registerPushToken(user.id, token);
    console.log('Push token registered:', token);

    return { message: 'Push token registered successfully' };
  }
}
