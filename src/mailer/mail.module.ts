import { Module, forwardRef } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { MailService } from './mail.service';
import { MailController } from './mail.controller';
import { ConfigModule } from '@nestjs/config';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { Config } from '../utils/config.service';
import { MailTemplateService } from './template.service';
import { MailJwtService } from './mail-jwt.service';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    ConfigModule,
    forwardRef(() => UsersModule),
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [Config],
      useFactory: (config: Config) => ({
        transport: {
          host: config.mailHost(),
          port: config.mailPort(),
          secure: true,
          auth: {
            user: config.mailUser(),
            pass: config.mailPass(),
          },
        },
        defaults: {
          from: config.mailFrom(),
        },
        template: {
          dir: __dirname + '/../mailer/templates',
          adapter: new HandlebarsAdapter(),
          options: {
            strict: true,
          },
        },
      }),
    }),
  ],
  controllers: [MailController],
  providers: [MailService, MailTemplateService, Config, MailJwtService],
  exports: [MailService, MailTemplateService, MailJwtService],
})
export class MailModule {}
