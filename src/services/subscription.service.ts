import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { User } from '../users/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class SubscriptionService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}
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

  getPlans() {
    return this.plans;
  }

  async getCurrentSubscription(userId: string) {
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const currentPlanId = user.isPremium ? 'premium' : 'free';
    const currentPlan = this.plans.find((p) => p.id === currentPlanId);

    if (!currentPlan) {
      throw new NotFoundException('Current plan not found');
    }

    return {
      plan: currentPlan.id,
      name: currentPlan.name,
      features: currentPlan.features,
      price: currentPlan.price,
      validUntil: user.subscriptionValidUntil,
    };
  }

  async subscribe(userId: string, planId: string) {
    const plan = this.plans.find((p) => p.id === planId);

    if (!plan) {
      throw new BadRequestException('Invalid plan ID');
    }

    await this.userRepository.update(userId, {
      isPremium: planId === 'premium',
      subscriptionValidUntil:
        planId === 'premium'
          ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          : null,
    });

    return {
      success: true,
      message: `Subscribed to ${plan.name}`,
      plan: planId,
    };
  }

  async cancelSubscription(userId: string) {
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.update(userId, {
      isPremium: false,
      subscriptionValidUntil: null,
    });

    return { success: true, message: 'Subscription canceled' };
  }
}
