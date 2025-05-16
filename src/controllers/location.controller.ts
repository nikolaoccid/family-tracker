import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { Location } from '../models/location.model';

@Controller('location')
export class LocationController {
  @Post()
  async sendLocation(@Body() location: Location) {
    // Logic to handle sending location
  }

  @Get('family/:familyId/locations')
  async getFamilyLocations(@Param('familyId') familyId: string) {
    // Logic to get family locations
  }

  @Post('emergency')
  async triggerEmergencyAlert(@Body() body: { userId: string; location: Location }) {
    // Logic to trigger emergency alert
  }
} 