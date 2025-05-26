import { Controller, Post, Body, Get, Param, Req } from '@nestjs/common';
import { Location } from '../models/location.model';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Location')
@ApiBearerAuth()
@Controller('location')
export class LocationController {
  @Post()
  async sendLocation(@Body() location: Location, @Req() req: Request) {
    const user = (req as any).user;
    console.log('user', user);

    console.log('Received location:', location);
    return { status: 'Location received successfully' };
  }

  @Get('family/:familyId/locations')
  async getFamilyLocations(@Param('familyId') familyId: string) {
    // Logic to get family locations
  }

  @Post('emergency')
  async triggerEmergencyAlert(
    @Body() body: { userId: string; location: Location },
  ) {
    // Logic to trigger emergency alert
  }
}
