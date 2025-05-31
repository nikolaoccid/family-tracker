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
    @Req() req: RequestType,
    @Body() body: Omit<CreateAlertDto, 'type' | 'message'>,
  ) {
    if (!req.user) {
      throw new Error('User not authenticated');
    }
    return this.alertService.createAlert(req.user.id, {
      ...body,
      type: 'emergency',
      message: 'Emergency alert',
    });
  }

  @Post('/alert/heading-home')
  createHeadingHome(
    @Req() req: RequestType,
    @Body() body: Omit<CreateAlertDto, 'type' | 'message'>,
  ) {
    if (!req.user) {
      throw new Error('User not authenticated');
    }
    return this.alertService.createAlert(req.user.id, {
      ...body,
      type: 'heading_home',
      message: 'Heading home',
    });
  }

  @Delete('/alert/:alertId')
  delete(@Param('alertId') alertId: string) {
    return this.alertService.deleteAlert(alertId);
  }
}
