import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Req,
} from '@nestjs/common';
import { FamilyService } from '../services/family.service';
import { CreateFamilyDto, UpdateFamilyDto } from '../models/family.model';
import {
  AddFamilyMemberDto,
  ToggleLocationSharingDto,
  UpdateFamilyMemberRoleDto,
} from '../models/family-member.model';
import { RequestType } from '../auth/types/request.type';
import { AuthenticatedUser } from '../auth/decorators/authenticated-user.decorator';
import { User } from '../users/user.entity';

@Controller('family')
export class FamilyController {
  constructor(private readonly familyService: FamilyService) {}

  @Get(':familyId')
  getFamily(@AuthenticatedUser() user: User, @Param('familyId') id: string) {
    return this.familyService.getFamily(id, user.id);
  }

  @Post()
  createFamily(@AuthenticatedUser() user: User, @Body() dto: CreateFamilyDto) {
    return this.familyService.createFamily(dto, user.id);
  }

  @Put(':familyId')
  updateFamily(@Param('familyId') id: string, @Body() dto: UpdateFamilyDto) {
    return this.familyService.updateFamily(id, dto);
  }

  @Delete(':familyId')
  deleteFamily(@Param('familyId') id: string) {
    return this.familyService.deleteFamily(id);
  }

  @Post(':familyId/members')
  addMember(@Param('familyId') id: string, @Body() body: AddFamilyMemberDto) {
    // Mock logic, replace with user lookup in production
    return this.familyService.addMember(id, body.email); // treating email as userId for now
  }

  @Delete(':familyId/members/:userId')
  removeMember(@Param('familyId') id: string, @Param('userId') userId: string) {
    return this.familyService.removeMember(id, userId);
  }

  @Put(':familyId/members/:userId/role')
  updateRole(
    @Param('familyId') id: string,
    @Param('userId') userId: string,
    @Body() dto: UpdateFamilyMemberRoleDto,
  ) {
    return this.familyService.updateRole(id, userId, dto.role);
  }

  @Put(':familyId/location-sharing')
  toggleSharing(
    @Req() req,
    @Param('familyId') id: string,
    @Body() dto: ToggleLocationSharingDto,
  ) {
    return this.familyService.toggleLocationSharing(
      id,
      req.user.id,
      dto.isSharing,
    );
  }
}
