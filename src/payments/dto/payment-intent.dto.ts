import type { PaymentIntentResult } from '../payments.gateway';

export class PaymentIntentDto implements PaymentIntentResult {
  /** Null when the provider created no client secret. */
  clientSecret: string | null;
  customerId: string;
}
