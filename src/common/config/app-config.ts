import { Env, envSchema } from './env.schema';

export class ConfigError extends Error {}

/** Typed, validated view of the environment. The only place that knows variable names. */
export class AppConfig {
  constructor(private readonly env: Env) {}

  static fromEnv(source: Record<string, string | undefined>): AppConfig {
    const parsed = envSchema.safeParse(source);
    if (!parsed.success) {
      const lines = parsed.error.issues.map((i) => `  - ${i.path.join('.') || '(root)'}: ${i.message}`);
      throw new ConfigError(`Invalid configuration:\n${lines.join('\n')}`);
    }
    return new AppConfig(parsed.data);
  }

  get nodeEnv() {
    return this.env.NODE_ENV;
  }
  get isProduction() {
    return this.env.NODE_ENV === 'production';
  }
  get port() {
    return this.env.PORT;
  }
  get logLevel() {
    return this.env.LOG_LEVEL;
  }
  get corsOrigins() {
    return this.env.CORS_ORIGINS;
  }
  get sessionSecret() {
    return this.env.SESSION_SECRET;
  }
  get jwtSecret() {
    return this.env.JWT_SECRET;
  }
  get jwtMailSecret() {
    return this.env.JWT_MAIL_SECRET;
  }
  get stripeSecretKey() {
    return this.env.STRIPE_SECRET_KEY;
  }
  get stream() {
    return { key: this.env.STREAM_API_KEY, secret: this.env.STREAM_API_SECRET };
  }
  get mail() {
    const e = this.env;
    return { host: e.MAIL_HOST, port: e.MAIL_PORT, user: e.MAIL_USER, pass: e.MAIL_PASS, from: e.MAIL_FROM };
  }
  get database() {
    const e = this.env;
    return {
      url: e.DATABASE_URL,
      host: e.DATABASE_HOST,
      port: e.DATABASE_PORT,
      username: e.DATABASE_USERNAME,
      password: e.DATABASE_PASSWORD,
      name: e.DATABASE_NAME,
      ssl: !e.DATABASE_DISABLE_SSL,
      poolSize: e.DATABASE_POOL_SIZE,
      statementTimeoutMs: e.DATABASE_STATEMENT_TIMEOUT_MS,
    };
  }
}
