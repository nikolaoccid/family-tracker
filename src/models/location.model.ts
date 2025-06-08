import {
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsOptional,
  IsDateString,
  IsArray,
  IsString,
} from 'class-validator';

export class LocationDto {
  @IsLatitude()
  latitude: number;

  @IsLongitude()
  longitude: number;

  @IsDateString()
  timestamp: string;

  @IsOptional()
  @IsNumber()
  accuracy?: number;

  @IsOptional()
  @IsNumber()
  speed?: number;

  @IsOptional()
  @IsNumber()
  heading?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  whoCanSeeLocation?: string[]; // array of user IDs
}

export class GetLocationHistoryDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsNumber()
  limit?: number;
}
