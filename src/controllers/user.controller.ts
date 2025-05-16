import { Controller, Post, Body } from '@nestjs/common';
import { User } from '../models/user.model';

@Controller('user')
export class UserController {
  @Post('push-token')
  async registerPushToken(@Body() user: User) {
    // Logic to register push token
  }
} 