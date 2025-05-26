import type { User } from '../../users/user.entity';

export class LoginResponseDto {
  user: User;
  token: string;
}
