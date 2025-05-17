import {
  Injectable,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { MailTemplateService } from './template.service';
import { MailJwtService } from './mail-jwt.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class MailService {
  constructor(
    private readonly mailerService: MailerService,
    private readonly templateService: MailTemplateService,
    private readonly mailJwtService: MailJwtService,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
  ) {}

  async sendConfirmAccountEmail(userId: number) {
    const user = await this.usersService.getById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const token = this.mailJwtService.sign(userId.toString());
    const template = this.templateService.buildConfirmAccountTemplate(
      userId.toString(),
      token,
    );

    return this.mailerService.sendMail({
      to: user.email,
      subject: template.subject,
      template: template.template,
      context: template.context,
    });
  }

  async sendResetPasswordEmail(userId: number) {
    const user = await this.usersService.getById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const token = this.mailJwtService.sign(userId.toString());
    const template = this.templateService.buildResetPasswordTemplate(
      userId.toString(),
      token,
    );

    return this.mailerService.sendMail({
      to: user.email,
      subject: template.subject,
      template: template.template,
      context: template.context,
    });
  }
}
