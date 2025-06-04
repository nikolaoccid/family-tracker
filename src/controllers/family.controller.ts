import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Req,
  NotFoundException,
} from '@nestjs/common';
import { FamilyService } from '../services/family.service';
import {
  CreateFamilyDto,
  FamilyInviteDto,
  UpdateFamilyDto,
} from '../models/family.model';
import {
  AddFamilyMemberDto,
  ToggleLocationSharingDto,
  UpdateFamilyMemberRoleDto,
} from '../models/family-member.model';
import { AuthenticatedUser } from '../auth/decorators/authenticated-user.decorator';
import { User } from '../users/user.entity';

@Controller('family')
export class FamilyController {
  constructor(private readonly familyService: FamilyService) {}

  @Get(':familyId')
  async getFamily(
    @AuthenticatedUser() user: User,
    @Param('familyId') id: string,
  ) {
    const family = await this.familyService.getFamily(id, user.id);

    if (!family) {
      throw new NotFoundException('Family not found');
    }
    return family;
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
    return this.familyService.inviteMember(id, body.email);
  }

  @Delete(':familyId/members/:userId')
  removeMember(@Param('familyId') id: string, @Param('userId') userId: string) {
    return this.familyService.removeMember(id, userId);
  }

  @Put(':familyId/members/:userId/role')
  async updateRole(
    @Param('familyId') id: string,
    @Param('userId') userId: string,
    @Body() dto: UpdateFamilyMemberRoleDto,
  ) {
    return await this.familyService.updateRole(id, userId, dto.role);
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

  @Post('verify')
  async verifyInviteToken(
    @AuthenticatedUser() user: User,
    @Body() familyInviteDto: FamilyInviteDto,
  ) {
    return await this.familyService.verifyToken(familyInviteDto.inviteToken);
  }

  @Post('accept')
  async acceptInviteToken(
    @AuthenticatedUser() user: User,
    @Body() familyInviteDto: FamilyInviteDto,
  ) {
    return await this.familyService.acceptToken(
      familyInviteDto.inviteToken,
      user.id,
    );
  }
}
