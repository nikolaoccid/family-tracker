import { Controller, Get, Post, Delete, Body } from '@nestjs/common';
import { SubscriptionService } from '../services/subscription.service';
import { SubscribeDto } from '../models/subscription.model';
import { AuthenticatedUser } from '../auth/decorators/authenticated-user.decorator';
import { User } from '../users/user.entity';

@Controller('subscription')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Get('plans')
  getPlans() {
    return this.subscriptionService.getPlans();
  }

  @Get()
  async getCurrent(@AuthenticatedUser() user: User) {
    return await this.subscriptionService.getCurrentSubscription(user.id);
  }

  @Post()
  async subscribe(@AuthenticatedUser() user: User, @Body() body: SubscribeDto) {
    return await this.subscriptionService.subscribe(user.id, body.planId);
  }

  @Delete()
  async cancel(@AuthenticatedUser() user: User) {
    return await this.subscriptionService.cancelSubscription(user.id);
  }
}
