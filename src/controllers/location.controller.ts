import { Controller, Post, Body, Get, Param, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { LocationDto } from '../models/location.model';

@ApiTags('Location')
@ApiBearerAuth()
@Controller('location')
export class LocationController {
  @Post()
  sendLocation(@Body() location: LocationDto, @Req() req: Request) {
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
