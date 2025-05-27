import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import { SafeZone } from '../types';
import {
  CreateSafeZoneDto,
  UpdateSafeZoneDto,
} from '../models/safe-zone.model';

@Controller('safe-zone')
export class SafeZoneController {
  @Post()
  async createSafeZone(@Body() safeZone: CreateSafeZoneDto) {
    // Logic to create safe zone
  }

  @Get('family/:familyId/safe-zones')
  async getSafeZones(@Param('familyId') familyId: string) {
    // Logic to get safe zones
  }

  @Put(':safeZoneId')
  async updateSafeZone(
    @Param('safeZoneId') safeZoneId: string,
    @Body() safeZone: UpdateSafeZoneDto,
  ) {
    // Logic to update safe zone
  }

  @Delete(':safeZoneId')
  async deleteSafeZone(@Param('safeZoneId') safeZoneId: string) {
    // Logic to delete safe zone
  }
}
