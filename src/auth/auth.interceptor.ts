import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  UnauthorizedException,
} from '@nestjs/common';
import { Observable } from 'rxjs';

import { UsersService } from '../users/users.service';
import { RequestType } from './types/request.type';
import { JwtService } from './jwt.service';

@Injectable()
export class AuthInterceptor implements NestInterceptor {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const req = context.switchToHttp().getRequest<RequestType>();

    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next.handle();
    }

    const token = authHeader.split(' ')[1];
    try {
      const decodedUser = await this.jwtService.verify(token);
      req.user = decodedUser ?? undefined;
    } catch (error) {
      console.error('AuthInterceptor: Invalid token', error);
      throw new UnauthorizedException('Invalid or expired token');
    }

    return next.handle();
  }
}
