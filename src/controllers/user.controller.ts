import { Controller, Post, Body, Put, Req } from '@nestjs/common';
import { SetStripeSubscriptionDto, UpdateUserDto } from '../models/user.model';

@Controller('user')
export class UserController {
  @Post('push-token')
  async registerPushToken(@Body() user: UpdateUserDto) {
    // Logic to register push token
  }
}
