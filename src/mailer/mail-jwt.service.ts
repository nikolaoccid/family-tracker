import { Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { Config } from '../utils/config.service';

@Injectable()
export class MailJwtService {
  private secret: string;

  constructor(private readonly config: Config) {
    this.secret = this.config.jwtMailSecret() ?? 'mail-secret';
  }

  sign(userId: string, expiresIn: string = '24h'): string {
    return jwt.sign({ userId }, this.secret, { expiresIn } as jwt.SignOptions);
  }

  verify(token: string): { userId: string } {
    if (!token) {
      throw new Error('Missing token');
    }
    const result = jwt.verify(token, this.secret);
    if (typeof result === 'string') {
      throw new Error('Token expected to be object');
    }
    const { userId } = result;
    if (!userId) {
      throw new Error('Invalid token payload');
    }
    return { userId };
  }

  signFamilyInvite(
    familyId: string,
    userId: string,
    expiresIn: string = '24h',
  ): string {
    return jwt.sign({ userId, familyId }, this.secret, {
      expiresIn,
    } as jwt.SignOptions);
  }

  verifyFamilyInvite(token: string): { userId: string; familyId: string } {
    if (!token) {
      throw new Error('Missing token');
    }
    const result = jwt.verify(token, this.secret);
    if (typeof result === 'string') {
      throw new Error('Token expected to be object');
    }
    const { userId, familyId } = result;
    if (!userId || !familyId) {
      throw new Error('Invalid token payload');
    }
    return { userId, familyId };
  }
}
