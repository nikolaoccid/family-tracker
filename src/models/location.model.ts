import { IsString, IsNotEmpty } from 'class-validator';

export class Location {
  @IsString()
  @IsNotEmpty()
  latitude: string;

  @IsString()
  @IsNotEmpty()
  longitude: string;

  @IsString()
  @IsNotEmpty()
  userId: string;
} 