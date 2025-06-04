// src/payment/payment.controller.ts
import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PaymentService } from '../services/payment.service';
import { AuthenticatedUser } from '../auth/decorators/authenticated-user.decorator';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('create-payment-intent')
  async createIntent(
    @Body('amount') amount: number,
    @Body('currency') currency: string,
    @AuthenticatedUser() user: any,
  ) {
    return this.paymentService.createPaymentIntent(
      amount,
      currency,
      user.email,
    );
  }
}
