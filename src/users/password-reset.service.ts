import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InvalidError } from '../common/errors/domain-error';
import { MailService, MailTokenService } from '../mailer';
import { User } from './entities/user.entity';
import { HashService } from './hash.service';
import { UsersService } from './users.service';

@Injectable()
export class PasswordResetService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly usersService: UsersService,
    private readonly hashService: HashService,
    private readonly mail: MailService,
    private readonly mailTokens: MailTokenService,
  ) {}

  /** Always succeeds from the caller's view so the endpoint cannot be used to probe for accounts. */
  async request(email: string): Promise<void> {
    const user = await this.usersService.getByEmail(email);
    if (user) await this.mail.sendResetPasswordEmail(user.id, user.email);
  }

  async complete(token: string, newPassword: string) {
    let userId: string;
    try {
      userId = this.mailTokens.verify(token).userId;
    } catch {
      throw new InvalidError('INVALID_RESET_TOKEN', 'Invalid or expired token');
    }
    const user = await this.usersService.requireById(userId);
    user.passwordHash = await this.hashService.hashPassword(newPassword);
    await this.users.save(user);
    return { message: 'Password has been reset successfully', userId: user.id };
  }
}
