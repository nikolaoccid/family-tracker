import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { MailTemplateService } from './template.service';

@Injectable()
export class MailService {
  constructor(
    private readonly mailerService: MailerService,
    private readonly templateService: MailTemplateService,
  ) {}

  async sendConfirmAccountEmail(email: string, userId: string, token: string) {
    const template = this.templateService.buildConfirmAccountTemplate(
      userId,
      token,
    );

    return this.mailerService.sendMail({
      to: email,
      subject: template.subject,
      template: template.template,
      context: template.context,
    });
  }

  async sendResetPasswordEmail(email: string, userId: string, token: string) {
    const template = this.templateService.buildResetPasswordTemplate(
      userId,
      token,
    );

    return this.mailerService.sendMail({
      to: email,
      subject: template.subject,
      template: template.template,
      context: template.context,
    });
  }
}
