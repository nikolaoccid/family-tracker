import { Controller, Post } from '@nestjs/common';
import { MailService } from './mail.service';

@Controller('mail')
export class MailController {
  constructor(private readonly mailService: MailService) {}

  @Post('send')
  async sendEmail() {
    return this.mailService.sendConfirmAccountEmail(
      'user@example.com',
      '1',
      '123456789',
    );
  }
}
