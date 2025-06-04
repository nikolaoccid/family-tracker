import { Injectable, InternalServerErrorException } from '@nestjs/common';
import Stripe from 'stripe';
import { Config } from '../utils/config.service';

@Injectable()
export class PaymentService {
  private stripe: Stripe;

  constructor(private config: Config) {
    this.stripe = new Stripe(this.config.stripeSecretKey() ?? '');
  }

  async createPaymentIntent(amount: number, currency: string, email: string) {
    try {
      const customer = await this.stripe.customers.create({
        email,
      });

      const paymentIntent = await this.stripe.paymentIntents.create({
        amount,
        currency,
        customer: customer.id,
        automatic_payment_methods: { enabled: true },
      });

      return {
        clientSecret: paymentIntent.client_secret,
        customerId: customer.id,
      };
    } catch (error) {
      console.error('Stripe PaymentIntent error:', error);
      throw new InternalServerErrorException('Failed to create payment intent');
    }
  }
}
