// dto/update-privacy-settings.dto.ts
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class SharingScheduleDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsString()
  name: string;

  @IsArray()
  days: (
    | 'monday'
    | 'tuesday'
    | 'wednesday'
    | 'thursday'
    | 'friday'
    | 'saturday'
    | 'sunday'
  )[];

  @IsString()
  startTime: string;

  @IsString()
  endTime: string;

  @IsBoolean()
  enabled: boolean;
}

export class UpdatePrivacySettingsDto {
  @IsBoolean()
  locationSharingEnabled: boolean;

  @IsEnum(['all', 'selected', 'none'])
  visibleTo: 'all' | 'selected' | 'none';

  @IsArray()
  selectedMembers: string[];

  @ValidateNested({ each: true })
  @Type(() => SharingScheduleDto)
  schedules: SharingScheduleDto[];

  @IsBoolean()
  notificationsEnabled: boolean;

  @IsBoolean()
  notifyLowBattery: boolean;

  @IsBoolean()
  notifyZoneEntry: boolean;

  @IsBoolean()
  notifyZoneExit: boolean;
}
