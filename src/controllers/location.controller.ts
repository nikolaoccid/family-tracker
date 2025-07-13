import { Controller, Post, Get, Body, Param, Req, Query } from '@nestjs/common';
import { LocationService } from '../services/location.service';
import { GetLocationHistoryDto, LocationDto } from '../models/location.model';
import { UpdateBatteryDto } from '../models/battery.model';
import { AuthenticatedUser } from '../auth/decorators/authenticated-user.decorator';
import { User } from '../users/user.entity';
import { NotificationService } from '../services/notification.service';

@Controller()
export class LocationController {
  constructor(
    private readonly locationService: LocationService,
    private readonly notificationService: NotificationService,
  ) {}

  @Get('/location/history/:userId')
  async getUserLocationHistory(
    @Param('userId') userId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? parseInt(limit, 10) : undefined;
    return this.locationService.getUserLocationHistory(userId, {
      startDate,
      endDate,
      limit: parsedLimit,
    });
  }

  @Post('/location')
  async reportLocation(
    @AuthenticatedUser() user: User,
    @Body() location: LocationDto,
  ) {
    console.log(
      'about to report location for user:',
      user.name,
      location.latitude,
      location.longitude,
    );
    const locationReportResponse = await this.locationService.reportLocation(
      user,
      location,
    );
    await this.notificationService.generateInAppNotifications(
      user.id,
      location,
    );
    return locationReportResponse;
  }

  @Get('/family/:familyId/locations')
  async getFamilyLocations(
    @AuthenticatedUser() user: User,
    @Param('familyId') familyId: string,
  ) {
    return await this.locationService.getFamilyLocations(familyId, user);
  }

  @Get('/user/:userId/location-history')
  getUserHistory(
    @Param('userId') userId: string,
    @Query() query: GetLocationHistoryDto,
  ) {
    return this.locationService.getUserLocationHistory(userId, query);
  }

  @Post('/user/battery')
  async updateBattery(
    @AuthenticatedUser() user: User,
    @Body() body: UpdateBatteryDto,
  ) {
    return await this.locationService.updateBatteryLevel(user, body.level);
  }
}
