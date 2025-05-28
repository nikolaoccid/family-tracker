import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
} from '@nestjs/common';
import { SafeZoneService } from '../services/safe-zone.service';
import {
  CreateSafeZoneDto,
  ToggleSafeZoneStatusDto,
  UpdateSafeZoneDto,
} from '../models/safe-zone.model';

@Controller()
export class SafeZoneController {
  constructor(private readonly safeZoneService: SafeZoneService) {}

  @Get('/family/:familyId/safe-zones')
  getFamilyZones(@Param('familyId') familyId: string) {
    return this.safeZoneService.getFamilyZones(familyId);
  }

  @Get('/safe-zone/:id')
  getSafeZone(@Param('id') id: string) {
    return this.safeZoneService.getSafeZone(id);
  }

  @Post('/safe-zone')
  createZone(@Body() dto: CreateSafeZoneDto) {
    return this.safeZoneService.create(dto);
  }

  @Put('/safe-zone/:id')
  updateZone(@Param('id') id: string, @Body() dto: UpdateSafeZoneDto) {
    return this.safeZoneService.update(id, dto);
  }

  @Put('/safe-zone/:id/status')
  toggleStatus(@Param('id') id: string, @Body() dto: ToggleSafeZoneStatusDto) {
    return this.safeZoneService.toggleStatus(id, dto.isActive);
  }

  @Delete('/safe-zone/:id')
  deleteZone(@Param('id') id: string) {
    return this.safeZoneService.delete(id);
  }
}
