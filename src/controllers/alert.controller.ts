import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Delete,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { RequestType } from '../auth/types/request.type';
import { AlertService } from '../services/alert.services';
import { CreateAlertDto } from '../models/alert.model';
import { AuthenticatedUser } from '../auth/decorators/authenticated-user.decorator';
import { User } from '../users/user.entity';

@Controller()
export class AlertController {
  constructor(private readonly alertService: AlertService) {}

  @Get('/family/:familyId/alerts')
  async getFamilyAlerts(
    @AuthenticatedUser() user: User,
    @Param('familyId') familyId: string,
  ) {
    return await this.alertService.getAlertsByFamilyForUser(familyId, user.id);
  }

  @Post('/emergency')
  createEmergency(
    @AuthenticatedUser() user: User,
    @Body() body: Omit<CreateAlertDto, 'type' | 'message'>,
  ) {
    console.log('Creating emergency alert for user:', user.id);
    console.log('Alert body:', body);
    return this.alertService.createAlert(user.id, {
      ...body,
      type: 'emergency',
      message: `Emergency alert for ${user.name}`,
    });
  }

  @Post('/alert/heading-home')
  createHeadingHome(
    @AuthenticatedUser() user: User,
    @Body() body: Omit<CreateAlertDto, 'type' | 'message'>,
  ) {
    return this.alertService.createAlert(user.id, {
      ...body,
      type: 'heading_home',
      message: `${user.name} is heading home`,
    });
  }

  @Delete('/alert/:alertId')
  delete(@Param('alertId') alertId: string) {
    return this.alertService.deleteAlert(alertId);
  }
}
