import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  NotFoundException,
} from '@nestjs/common';
import { family, familyMembers, alerts, safeZones } from '../mock/data';

@Controller('family')
export class FamilyController {
  private currentFamily = { ...family };
  private alertList = [...alerts];
  private zoneList = [...safeZones];

  @Get(':familyId')
  getFamily(@Param('familyId') familyId: string) {
    if (this.currentFamily.id !== familyId) {
      throw new NotFoundException('Family not found');
    }
    return this.currentFamily;
  }

  @Post()
  createFamily(@Body() body: { name: string }) {
    //TODO on creating family user creating should be added as admin!
    this.currentFamily = {
      ...this.currentFamily,
      name: body.name,
      createdAt: new Date().toISOString(),
    };
    return this.currentFamily;
  }

  @Put(':familyId')
  updateFamily(
    @Param('familyId') familyId: string,
    @Body() body: Partial<typeof family>,
  ) {
    if (this.currentFamily.id !== familyId) {
      throw new NotFoundException('Family not found');
    }
    this.currentFamily = { ...this.currentFamily, ...body };
    return this.currentFamily;
  }

  @Post(':familyId/members')
  addMember(@Param('familyId') familyId: string, @Body('email') email: string) {
    if (this.currentFamily.id !== familyId) {
      throw new NotFoundException('Family not found');
    }
    const newMember = familyMembers.find((m) => m.email === email);
    if (
      newMember &&
      !this.currentFamily.members.find((m) => m.email === email)
    ) {
      this.currentFamily.members.push(newMember);
    }
    return this.currentFamily;
  }

  @Delete(':familyId/members/:memberId')
  removeMember(
    @Param('familyId') familyId: string,
    @Param('memberId') memberId: string,
  ) {
    if (this.currentFamily.id !== familyId) {
      throw new NotFoundException('Family not found');
    }
    this.currentFamily.members = this.currentFamily.members.filter(
      (m) => m.id !== memberId,
    );
    return this.currentFamily;
  }

  @Put(':familyId/members/:memberId/role')
  updateRole(
    @Param('familyId') familyId: string,
    @Param('memberId') memberId: string,
    @Body('role') role: 'admin' | 'member',
  ) {
    if (this.currentFamily.id !== familyId) {
      throw new NotFoundException('Family not found');
    }
    this.currentFamily.members = this.currentFamily.members.map((m) =>
      m.id === memberId ? { ...m, role } : m,
    );
    return this.currentFamily;
  }

  @Put(':familyId/location-sharing')
  toggleLocationSharing(
    @Param('familyId') familyId: string,
    @Body('isSharing') isSharing: boolean,
  ) {
    if (this.currentFamily.id !== familyId) {
      throw new NotFoundException('Family not found');
    }
    this.currentFamily.members = this.currentFamily.members.map((m) => ({
      ...m,
      isSharing,
    }));
    return this.currentFamily;
  }

  @Get(':familyId/locations')
  getFamilyLocations(@Param('familyId') familyId: string) {
    if (this.currentFamily.id !== familyId) {
      throw new NotFoundException('Family not found');
    }
    return this.currentFamily.members.map(({ id, location, lastSeen }) => ({
      id,
      location,
      lastSeen,
    }));
  }

  @Get(':familyId/alerts')
  getFamilyAlerts(@Param('familyId') familyId: string) {
    if (this.currentFamily.id !== familyId) {
      throw new NotFoundException('Family not found');
    }
    return this.alertList;
  }

  @Get(':familyId/safe-zones')
  getSafeZones(@Param('familyId') familyId: string) {
    if (this.currentFamily.id !== familyId) {
      throw new NotFoundException('Family not found');
    }
    return this.zoneList;
  }

  @Delete(':familyId')
  deleteFamily(@Param('familyId') familyId: string) {
    if (this.currentFamily.id !== familyId) {
      throw new NotFoundException('Family not found');
    }
    return { message: 'Family deleted successfully' };
  }
}
