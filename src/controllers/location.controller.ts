import { Controller, Post, Get, Body, Param, Req, Query } from '@nestjs/common';
import { LocationService } from '../services/location.service';
import { GetLocationHistoryDto, LocationDto } from '../models/location.model';
import { UpdateBatteryDto } from '../models/battery.model';
import { RequestType } from '../auth/types/request.type';

@Controller()
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Post('/location')
  reportLocation(@Req() req: RequestType, @Body() dto: LocationDto) {
    if (!req.user || !req.user.id) {
      throw new Error('User not authenticated');
    }
    return this.locationService.reportLocation(req.user.id, dto);
  }

  @Get('/family/:familyId/locations')
  getFamilyLocations(@Param('familyId') familyId: string) {
    return this.locationService.getFamilyLocations(familyId);
  }

  @Get('/user/:userId/location-history')
  getUserHistory(
    @Param('userId') userId: string,
    @Query() query: GetLocationHistoryDto,
  ) {
    return this.locationService.getUserLocationHistory(userId, query);
  }

  @Post('/user/battery')
  updateBattery(@Req() req, @Body() body: UpdateBatteryDto) {
    return this.locationService.updateBatteryLevel(req.user.id, body.level);
  }
}
