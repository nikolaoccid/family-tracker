import { Injectable } from '@nestjs/common';

@Injectable()
export class MailTemplateService {
  private readonly baseWebUrl = 'https://family-tracker.app';
  private readonly baseAppScheme = 'app.familytracker://';

  buildConfirmAccountTemplate(userId: string, token: string) {
    const link = `${this.baseWebUrl}/confirm?userId=${userId}&token=${token}`;
    const deepLink = `${this.baseAppScheme}confirm?userId=${userId}&token=${token}`;

    console.log('deepLink', deepLink);

    return {
      subject: 'Confirm your Family Tracker account',
      template: 'confirm-account',
      context: {
        link,
        deepLink,
      },
    };
  }

  buildResetPasswordTemplate(userId: string, token: string) {
    const link = `${this.baseWebUrl}/reset-password?userId=${userId}&token=${token}`;
    const deepLink = `${this.baseAppScheme}reset-password?userId=${userId}&token=${token}`;

    return {
      subject: 'Reset your Family Tracker password',
      template: 'reset-password',
      context: {
        link,
        deepLink,
      },
    };
  }
}
