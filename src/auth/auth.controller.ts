import {
  Body,
  Controller,
  Post,
  Session,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login.response.dto';
import { JwtService } from './jwt.service';

@Controller('auth')
@ApiTags('Auth')
@ApiBearerAuth()
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
  ) {}

  @Post('/login')
  async login(
    @Body() loginDto: LoginDto,
    @Session() session: { userId?: string },
  ) {
    const user = await this.authService.getUserByLoginCredentials(loginDto);
    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }
    const userId = user.id.toString();
    session.userId = userId;
    return { userId };
  }

  @Post('/logout')
  logout(@Session() session: { userId?: string }) {
    session.userId = undefined;
    return {};
  }

  @Post('/login/jwt')
  async loginJwt(@Body() loginDto: LoginDto): Promise<LoginResponseDto> {
    const user = await this.authService.getUserByLoginCredentials(loginDto);
    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }
    return { user: user, token: this.jwtService.sign(user) };
  }
}
