import { Controller, Get, Param, Query } from '@nestjs/common';
import { ZoneAnalyticsService } from '../services/zone-analytics.service';

@Controller('zone-analytics')
export class ZoneAnalyticsController {
  constructor(private readonly zoneAnalyticsService: ZoneAnalyticsService) {}

  @Get('/:zoneId/:userId')
  getZoneAnalytics(
    @Param('zoneId') zoneId: string,
    @Param('userId') userId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    console.log(
      'zone analytics called for zoneId:',
      zoneId,
      'userId:',
      userId,
      'startDate:',
      startDate,
      'endDate:',
      endDate,
    );
    return this.zoneAnalyticsService.getZoneAnalytics(
      zoneId,
      userId,
      startDate,
      endDate,
    );
  }

  @Get('/user/:userId/summary')
  getUserAnalyticsSummary(
    @Param('userId') userId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.zoneAnalyticsService.getUserAnalyticsSummary(
      userId,
      startDate,
      endDate,
    );
  }

  @Get('/user/:userId/visits')
  async getUserZoneVisits(@Param('userId') userId: string) {
    return this.zoneAnalyticsService.getUserZoneVisits(userId);
  }
}
