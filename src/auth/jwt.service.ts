import { Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { Config } from '../utils/config.service';

@Injectable()
export class JwtService {
  private secret: string;

  constructor(
    private readonly usersService: UsersService,
    private readonly config: Config,
  ) {
    this.secret = this.config.jwtSecret() ?? 'secret';
  }

  sign(user: User) {
    return jwt.sign({ userId: user.id }, this.secret);
  }

  async verify(token: string | undefined) {
    if (!token) {
      throw new Error('Missing token');
    }
    const result = jwt.verify(token, this.secret);
    if (typeof result === 'string') {
      throw new Error('Token expected to be object');
    }
    const { userId } = result;
    const user = await this.usersService.getById(userId);

    if (!user) {
      throw new Error('No such user');
    }

    return user;
  }
}
