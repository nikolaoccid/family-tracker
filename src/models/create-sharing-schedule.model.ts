import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsString,
  Matches,
} from 'class-validator';
import { DayOfWeek } from '../entitites/sharing-schedule.entity';

export class CreateSharingScheduleModel {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsArray()
  @IsNotEmpty()
  days: DayOfWeek[];

  @IsString()
  @IsNotEmpty()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'startTime must be in HH:MM format',
  })
  startTime: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'endTime must be in HH:MM format',
  })
  endTime: string;

  @IsBoolean()
  enabled: boolean;
}
