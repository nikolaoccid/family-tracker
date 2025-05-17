import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Get,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { AuthenticatedUser } from '../auth/decorators/authenticated-user.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './user.entity';
import { UsersService } from './users.service';
import { MailService } from '../mailer/mail.service';

@Controller('users')
@ApiTags('Users')
@ApiBearerAuth()
@UseInterceptors(ClassSerializerInterceptor)
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly mailService: MailService,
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
    const user = await this.usersService.create(createUserDto);
    if (user) {
      await this.mailService.sendConfirmAccountEmail(user.id);
      console.log('mail sent');
    }
    return user;
  }
  @Post('reset-password')
  async resetPassword(@Body('email') email: string) {
    return await this.usersService.resetPassword(email);
  }
}
