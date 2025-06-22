import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as process from 'process';

@Injectable()
export class Config {
  constructor(private readonly config: ConfigService) {
    if (!config) {
      throw new Error('ConfigService must be initialized');
    }
  }

  databaseHost = () =>
    process.env.DATABASE_HOST ?? this.config.get<string>('DATABASE_HOST');
  databasePort = () =>
    parseInt(
      process.env.DATABASE_PORT ??
        this.config.get<string>('DATABASE_PORT') ??
        '5432',
    );
  databaseUsername = () =>
    process.env.DATABASE_USERNAME ??
    this.config.get<string>('DATABASE_USERNAME');
  databasePassword = () =>
    process.env.DATABASE_PASSWORD ??
    this.config.get<string>('DATABASE_PASSWORD');
  databaseName = () =>
    process.env.DATABASE_NAME ?? this.config.get<string>('DATABASE_NAME');
  sessionSecret = () =>
    process.env.SESSION_SECRET ?? this.config.get<string>('SESSION_SECRET');
  jwtSecret = () =>
    process.env.JWT_SECRET ?? this.config.get<string>('JWT_SECRET');
  jwtMailSecret = () =>
    process.env.JWT_MAIL_SECRET ?? this.config.get<string>('JWT_MAIL_SECRET');
  databaseDisableSsl = () =>
    process.env.DATABASE_DISABLE_SSL ??
    this.config.get<string>('DATABASE_DISABLE_SSL');
  synchronize = () =>
    process.env.SYNCHRONIZE ?? this.config.get<string>('SYNCHRONIZE');
  mailHost = () =>
    process.env.MAIL_HOST ?? this.config.get<string>('MAIL_HOST');

  mailPort = () =>
    parseInt(
      process.env.MAIL_PORT ?? this.config.get<string>('MAIL_PORT') ?? '465',
    );

  mailUser = () =>
    process.env.MAIL_USER ?? this.config.get<string>('MAIL_USER');

  mailPass = () =>
    process.env.MAIL_PASS ?? this.config.get<string>('MAIL_PASS');

  mailFrom = () =>
    process.env.MAIL_FROM ?? this.config.get<string>('MAIL_FROM');
  stripeSecretKey = () =>
    process.env.STRIPE_SECRET_KEY ??
    this.config.get<string>('STRIPE_SECRET_KEY');
  streamApiKey = () =>
    process.env.STREAM_API_KEY ?? this.config.get<string>('STREAM_API_KEY');
  streamApiSecret = () =>
    process.env.STREAM_API_SECRET ??
    this.config.get<string>('STREAM_API_SECRET');
}
