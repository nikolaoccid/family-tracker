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
import { AuthenticatedUser } from '../auth/decorators/authenticated-user.decorator';
import { User } from '../users/user.entity';

@Controller()
export class SafeZoneController {
  constructor(private readonly safeZoneService: SafeZoneService) {}

  @Get('/family/:familyId/safe-zones')
  async getFamilyZones(@Param('familyId') familyId: string) {
    return await this.safeZoneService.getFamilyZones(familyId);
  }

  @Get('/safe-zone/:id')
  async getSafeZone(@Param('id') id: string) {
    return await this.safeZoneService.getSafeZone(id);
  }

  @Post('/safe-zone')
  async createZone(@Body() dto: CreateSafeZoneDto) {
    return await this.safeZoneService.create(dto);
  }

  @Put('/safe-zone/:id')
  async updateZone(@Param('id') id: string, @Body() dto: UpdateSafeZoneDto) {
    return await this.safeZoneService.update(id, dto);
  }

  @Put('/safe-zone/:id/status')
  async toggleStatus(
    @Param('id') id: string,
    @Body() dto: ToggleSafeZoneStatusDto,
  ) {
    return await this.safeZoneService.toggleStatus(id, dto.isActive);
  }

  @Delete('/safe-zone/:id')
  async deleteZone(@Param('id') id: string) {
    return await this.safeZoneService.delete(id);
  }
}
