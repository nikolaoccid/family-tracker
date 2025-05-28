import {
  IsEmail,
  IsOptional,
  IsString,
  IsBoolean,
  IsDateString,
} from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  avatar?: string;

  @IsOptional()
  @IsString()
  phone?: string;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  avatar?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsBoolean()
  hasNotificationsEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  hasLocationEnabled?: boolean;
}

export class SetStripeSubscriptionDto {
  @IsString()
  stripeCustomerId: string;

  @IsString()
  stripeSubscriptionId: string;

  @IsDateString()
  subscriptionValidUntil: string;
}
