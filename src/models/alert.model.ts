import {
  IsEnum,
  IsString,
  IsOptional,
  IsLatitude,
  IsLongitude,
  IsDateString,
  IsNumber,
} from 'class-validator';

export class CreateAlertDto {
  @IsEnum([
    'emergency',
    'zone_exit',
    'zone_entry',
    'low_battery',
    'heading_home',
  ])
  type:
    | 'emergency'
    | 'zone_exit'
    | 'zone_entry'
    | 'low_battery'
    | 'heading_home';

  @IsString()
  message: string;

  @IsString()
  familyId: string;

  @IsOptional()
  @IsLatitude()
  latitude?: number;

  @IsOptional()
  @IsLongitude()
  longitude?: number;

  @IsOptional()
  @IsDateString()
  locationTimestamp?: string;

  @IsOptional()
  @IsNumber()
  accuracy?: number;

  @IsOptional()
  @IsNumber()
  speed?: number;

  @IsOptional()
  @IsNumber()
  heading?: number;
}
