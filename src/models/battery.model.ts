import { IsNumber } from 'class-validator';

export class UpdateBatteryDto {
  @IsNumber()
  level: number;
}
