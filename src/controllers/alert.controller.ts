import { Controller, Get, Post, Param, Body, Delete } from '@nestjs/common';
import { AlertService } from '../services/alert.services';
import { CreateAlertDto } from '../models/alert.model';
import { AuthenticatedUser } from '../auth/decorators/authenticated-user.decorator';
import { User } from '../users/user.entity';
import { NotificationService } from '../services/notification.service';

@Controller()
export class AlertController {
  constructor(
    private readonly alertService: AlertService,
    private readonly notificationService: NotificationService,
  ) {}

  @Get('/family/:familyId/alerts')
  async getFamilyAlerts(
    @AuthenticatedUser() user: User,
    @Param('familyId') familyId: string,
  ) {
    return await this.alertService.getAlertsByFamilyForUser(familyId, user.id);
  }

  @Post('alert/emergency')
  async createEmergency(
    @AuthenticatedUser() user: User,
    @Body() body: Omit<CreateAlertDto, 'type' | 'message'>,
  ) {
    console.log('body', body);
    const message = `Emergency alert for ${user.name}`;
    const alert = this.alertService.createAlert(user.id, {
      ...body,
      type: 'emergency',
      message,
    });
    await this.notificationService.sendNotificationForFamily(user.id, message);
    return alert;
  }

  @Post('/alert/heading-home')
  async createHeadingHome(
    @AuthenticatedUser() user: User,
    @Body() body: Omit<CreateAlertDto, 'type' | 'message'>,
  ) {
    const message = `Heading home alert for ${user.name}`;
    const res = await this.alertService.createAlert(user.id, {
      ...body,
      type: 'heading_home',
      message,
    });
    await this.notificationService.sendNotificationForFamily(user.id, message);
    return res;
  }

  @Delete('/alert/:alertId')
  delete(@Param('alertId') alertId: string) {
    return this.alertService.deleteAlert(alertId);
  }
}
