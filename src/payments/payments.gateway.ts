import { Injectable, Logger } from '@nestjs/common';
import Stripe from 'stripe';
import { AppConfig } from '../common/config/app-config';
import { UnavailableError } from '../common/errors/domain-error';

export interface PaymentIntentRequest {
  amount: number;
  currency: string;
  email: string;
}

export interface PaymentIntentResult {
  clientSecret: string | null;
  customerId: string;
}

const STRIPE_TIMEOUT_MS = 10_000;

/** The only code that talks to Stripe: bounded by a timeout, retried by the SDK, errors mapped to ours. */
@Injectable()
export class PaymentsGateway {
  private readonly logger = new Logger(PaymentsGateway.name);
  private readonly stripe: Stripe;

  constructor(config: AppConfig) {
    this.stripe = new Stripe(config.stripeSecretKey, { timeout: STRIPE_TIMEOUT_MS, maxNetworkRetries: 2 });
  }

  async createPaymentIntent({ amount, currency, email }: PaymentIntentRequest): Promise<PaymentIntentResult> {
    try {
      const customer = await this.stripe.customers.create({ email });
      const intent = await this.stripe.paymentIntents.create({
        amount,
        currency,
        customer: customer.id,
        automatic_payment_methods: { enabled: true },
      });
      return { clientSecret: intent.client_secret, customerId: customer.id };
    } catch (err) {
      this.logger.error({ err }, 'Stripe payment intent failed');
      throw new UnavailableError('PAYMENT_PROVIDER_ERROR', 'Failed to create payment intent');
    }
  }
}
