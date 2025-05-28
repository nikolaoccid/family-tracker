import { Injectable } from '@nestjs/common';

@Injectable()
export class SubscriptionService {
  private plans = [
    {
      id: 'free',
      name: 'Free',
      price: 0,
      features: ['Basic tracking'],
    },
    {
      id: 'premium',
      name: 'Premium',
      price: 9.99,
      features: ['Real-time location', 'Safe zones', 'Battery alerts'],
      isPopular: true,
    },
  ];

  async getPlans() {
    return this.plans;
  }

  async getCurrentSubscription(userId: string) {
    // TODO: Replace with DB lookup
    return {
      plan: 'Free',
      features: ['Basic tracking'],
    };
  }

  async subscribe(userId: string, planId: string) {
    // TODO: Store plan in DB
    return { success: true, message: `Subscribed to plan ${planId}` };
  }

  async cancelSubscription(userId: string) {
    // TODO: Remove plan in DB
    return { success: true, message: 'Subscription canceled' };
  }
}
