import { Controller, Post, Body } from '@nestjs/common';
import { UpdateUserDto } from '../models/user.model';

@Controller('user')
export class UserController {
  @Post('push-token')
  async registerPushToken(@Body() user: UpdateUserDto) {
    // Logic to register push token
  }
}
