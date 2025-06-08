import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { ClassSerializerInterceptor } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser } from '../auth/decorators/authenticated-user.decorator';
import { CreateSharingScheduleModel } from '../models/create-sharing-schedule.model';
import { SharingScheduleService } from '../services/sharing-schedule.service';
import { SharingSchedule } from '../entitites/sharing-schedule.entity';
import { User } from '../users/user.entity';

@Controller('sharing-schedules')
@ApiTags('Sharing Schedules')
@ApiBearerAuth()
@UseInterceptors(ClassSerializerInterceptor)
export class SharingScheduleController {
  constructor(
    private readonly sharingScheduleService: SharingScheduleService,
  ) {}

  @Post()
  async create(
    @Body() createDto: CreateSharingScheduleModel,
    @AuthenticatedUser() user: User,
  ): Promise<SharingSchedule> {
    return this.sharingScheduleService.create(createDto, user);
  }

  @Get()
  async findAll(@AuthenticatedUser() user: User): Promise<SharingSchedule[]> {
    return this.sharingScheduleService.findAll(user);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @AuthenticatedUser() user: User,
  ): Promise<SharingSchedule> {
    return this.sharingScheduleService.findOne(id, user);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateDto: Partial<CreateSharingScheduleModel>,
    @AuthenticatedUser() user: User,
  ): Promise<SharingSchedule> {
    return this.sharingScheduleService.update(id, updateDto, user);
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @AuthenticatedUser() user: User,
  ): Promise<void> {
    return this.sharingScheduleService.remove(id, user);
  }
}
