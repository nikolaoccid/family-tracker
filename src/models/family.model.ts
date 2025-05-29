import { IsString, IsOptional } from 'class-validator';

export class CreateFamilyDto {
  @IsString()
  name: string;
}

export class UpdateFamilyDto {
  @IsOptional()
  @IsString()
  name?: string;
}

export class FamilyInviteDto {
  @IsString()
  inviteToken: string;
}
