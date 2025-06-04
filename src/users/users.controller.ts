import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Get,
  Post,
  Put,
  Req,
  UnauthorizedException,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { AuthenticatedUser } from '../auth/decorators/authenticated-user.decorator';
import { User } from './user.entity';
import { UsersService } from './users.service';
import { JwtService } from '../auth/jwt.service';
import { HashService } from './hash.service';
import { CreateUserDto, SetStripeSubscriptionDto } from '../models/user.model';

@Controller('users')
@ApiTags('Users')
@ApiBearerAuth()
@UseInterceptors(ClassSerializerInterceptor)
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly hashService: HashService,
  ) {}

  @Get()
  async getAll() {
    return await this.usersService.findAll();
  }

  @Get('me')
  me(@AuthenticatedUser() user: User) {
    return user;
  }

  @Post()
  async create(@Body() createUserDto: CreateUserDto) {
    const existingUser = await this.usersService.getByEmail(
      createUserDto.email,
    );
    let user: User;

    if (existingUser) {
      const isPasswordMatch = await this.hashService.isMatch(
        createUserDto.password,
        existingUser.passwordHash,
      );
      if (!isPasswordMatch) {
        throw new UnauthorizedException(
          "Password does not match the existing user's password",
        );
      }
      user = existingUser;
    } else {
      const newUser = await this.usersService.create(createUserDto);
      if (newUser) {
        //TODO return
        // await this.mailService.sendConfirmAccountEmail(newUser.id);
        console.log('mail sent');
      }
      user = newUser;
    }

    if (!user) {
      throw new UnauthorizedException('User not created');
    }

    return {
      user,
      token: this.jwtService.sign(user),
    };
  }

  @Post('reset-password')
  async resetPassword(@Body('email') email: string) {
    return await this.usersService.resetPassword(email);
  }

  @Post('complete-reset')
  async completePasswordReset(
    @Body('token') token: string,
    @Body('newPassword') newPassword: string,
  ) {
    return await this.usersService.completePasswordReset(token, newPassword);
  }

  @Put('/user/stripe-subscription')
  setStripeSubscription(@Req() req, @Body() dto: SetStripeSubscriptionDto) {
    return this.usersService.setStripeSubscription(req.user.id, dto);
  }

  @Put('/profile')
  async updateProfile(
    @AuthenticatedUser() user: User,
    @Body() userData: Partial<User>,
  ) {
    const updatedUser = await this.usersService.updateUser(user.id, userData);
    return updatedUser;
  }
}
