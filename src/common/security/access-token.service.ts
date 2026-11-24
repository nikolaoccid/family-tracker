import { Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { AppConfig } from '../config/app-config';
import { UnauthorizedError } from '../errors/domain-error';

/**
 * Signs and verifies the bearer token issued at login. Domain-free: it only knows a user id.
 * Tokens carry no expiry because already-issued app tokens must keep working.
 */
@Injectable()
export class AccessTokenService {
  constructor(private readonly config: AppConfig) {}

  sign(userId: string): string {
    return jwt.sign({ userId }, this.config.jwtSecret);
  }

  verify(token: string | undefined): string {
    if (!token) throw new UnauthorizedError('TOKEN_MISSING', 'Missing token');
    try {
      const payload = jwt.verify(token, this.config.jwtSecret);
      if (typeof payload === 'string' || typeof payload.userId !== 'string') {
        throw new Error('bad payload');
      }
      return payload.userId;
    } catch {
      throw new UnauthorizedError('TOKEN_INVALID', 'Invalid or expired token');
    }
  }
}
