import { Injectable } from '@nestjs/common';

@Injectable()
export class MailTemplateService {
  private readonly baseWebUrl = 'https://family-tracker.app';
  private readonly baseAppScheme = 'app.familytracker://';

  buildConfirmAccountTemplate(userId: string, token: string) {
    const deepLink = `${this.baseAppScheme}confirm?userId=${userId}&token=${token}`;

    return {
      subject: 'Confirm your Family Tracker account',
      template: 'confirm-account',
      context: {
        deepLink,
      },
    };
  }

  buildResetPasswordTemplate(userId: string, token: string) {
    const deepLink = `${this.baseAppScheme}reset-password?userId=${userId}&token=${token}`;

    return {
      subject: 'Reset your Family Tracker password',
      template: 'reset-password',
      context: {
        deepLink,
      },
    };
  }

  buildFamilyInviteTemplate(invitedEmail: string, token: string) {
    const deepLink = `${this.baseAppScheme}family-invite?invitedEmail=${invitedEmail}&token=${token}`;

    console.log('deepLink', invitedEmail, deepLink);

    return {
      subject: 'You have been invited to join a Family Tracker family',
      template: 'join-family',
      context: {
        deepLink,
      },
    };
  }
}
