import {
  IsString,
  IsArray,
  IsLatitude,
  IsLongitude,
  IsBoolean,
  IsNumber,
  IsOptional,
} from 'class-validator';

export class CreateSafeZoneDto {
  @IsString()
  name: string;

  @IsString()
  color: string;

  @IsNumber()
  radius: number;

  @IsLatitude()
  centerLatitude: number;

  @IsLongitude()
  centerLongitude: number;

  @IsArray()
  @IsString({ each: true })
  membersToTrack: string[];

  @IsBoolean()
  isActive: boolean;

  @IsString()
  familyId: string;
}

export class UpdateSafeZoneDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsNumber()
  radius?: number;

  @IsOptional()
  @IsLatitude()
  centerLatitude?: number;

  @IsOptional()
  @IsLongitude()
  centerLongitude?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  membersToTrack?: string[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class ToggleSafeZoneStatusDto {
  @IsBoolean()
  isActive: boolean;
}
