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

  async sendConfirmAccountEmail(userId: string) {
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

  async sendResetPasswordEmail(userId: string) {
    const user = await this.usersService.getById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const token = this.mailJwtService.sign(userId.toString());
    const template = this.templateService.buildResetPasswordTemplate(
      userId.toString(),
      token,
    );

    const res = await this.mailerService.sendMail({
      to: user.email,
      subject: template.subject,
      template: template.template,
      context: template.context,
    });
    return res;
  }

  async sendFamilyInvitationEmail(invitedEmail: string, familyId: string) {
    const token = this.mailJwtService.signFamilyInvite(
      familyId,
      invitedEmail.toString(),
    );
    const template = this.templateService.buildFamilyInviteTemplate(
      invitedEmail.toString(),
      token,
    );

    return this.mailerService.sendMail({
      to: invitedEmail,
      subject: template.subject,
      template: template.template,
      context: template.context,
    });
  }
}
