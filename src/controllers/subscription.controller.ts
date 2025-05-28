import { Controller, Get, Post, Delete, Body, Req } from '@nestjs/common';
import { SubscriptionService } from '../services/subscription.service';
import { SubscribeDto } from '../models/subscription.model';

@Controller('subscription')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Get('plans')
  getPlans() {
    return this.subscriptionService.getPlans();
  }

  @Get()
  getCurrent(@Req() req) {
    return this.subscriptionService.getCurrentSubscription(req.user.id);
  }

  @Post()
  subscribe(@Req() req, @Body() body: SubscribeDto) {
    return this.subscriptionService.subscribe(req.user.id, body.planId);
  }

  @Delete()
  cancel(@Req() req) {
    return this.subscriptionService.cancelSubscription(req.user.id);
  }
}
