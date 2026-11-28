import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { MailService } from '../mailer';
import { SendConfirmationDto } from './dto/user.dto';
import { UsersService } from './users.service';

/** Kept under /mail for existing clients; lives here because it needs the user's address. */
@Controller('mail')
export class AccountMailController {
  constructor(
    private readonly mail: MailService,
    private readonly users: UsersService,
  ) {}

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('send')
  @HttpCode(HttpStatus.NO_CONTENT)
  async sendConfirmation(@Body() dto: SendConfirmationDto): Promise<void> {
    const user = await this.users.requireById(dto.userId);
    await this.mail.sendConfirmAccountEmail(user.id, user.email);
  }
}
