import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InvalidError } from '../common/errors/domain-error';
import { PaymentsGateway } from '../payments';
import { SetStripeSubscriptionDto } from './dto/user.dto';
import { User } from './entities/user.entity';

@Injectable()
export class StripeSubscriptionService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly payments: PaymentsGateway,
  ) {}

  /**
   * Premium is granted only for a subscription Stripe confirms is active and belongs to this user's
   * customer. The period end comes from Stripe; the client's `subscriptionValidUntil` is ignored.
   */
  async confirm(user: User, dto: SetStripeSubscriptionDto) {
    const sub = await this.payments.retrieveSubscription(dto.stripeSubscriptionId);
    const ownedByUser =
      !!sub && sub.customerId === dto.stripeCustomerId && sub.customerEmail?.toLowerCase() === user.email.toLowerCase();
    if (!sub || !ownedByUser || !sub.active) {
      throw new InvalidError(
        'SUBSCRIPTION_NOT_VERIFIED',
        'Stripe does not confirm an active subscription for this account',
      );
    }
    await this.users.update(user.id, {
      stripeCustomerId: sub.customerId,
      stripeSubscriptionId: dto.stripeSubscriptionId,
      subscriptionValidUntil: sub.currentPeriodEnd,
      isPremium: true,
    });
    return { success: true };
  }
}
