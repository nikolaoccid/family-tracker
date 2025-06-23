import { ClassSerializerInterceptor, Module } from '@nestjs/common';
import { HealthController } from './controllers/health.controller';
import { UtilsModule } from './utils/utils.module';
import { User } from './users/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Config } from './utils/config.service';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
import { CookieSessionModule } from 'nestjs-cookie-session';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { QueryFailedErrorFilter } from '../query-failed-error.filter';
import { AxiosErrorFilter } from '../axios-error.filter';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { MailModule } from './mailer/mail.module';
import { FamilyController } from './controllers/family.controller';
import { LocationController } from './controllers/location.controller';
import { FamilyMember } from './entitites/family-member.entity';
import { Family } from './entitites/family.entity';
import { LocationHistory } from './entitites/location-history.entity';
import { SafeZone } from './entitites/safe-zone.entity';
import { Alert } from './entitites/alert.entity';
import { AlertController } from './controllers/alert.controller';
import { AlertService } from './services/alert.services';
import { FamilyService } from './services/family.service';
import { LocationService } from './services/location.service';
import { SafeZoneService } from './services/safe-zone.service';
import { SafeZoneController } from './controllers/safe-zone.controller';
import { NotificationController } from './controllers/notification.controller';
import { NotificationService } from './services/notification.service';
import { SubscriptionController } from './controllers/subscription.controller';
import { SubscriptionService } from './services/subscription.service';
import { PaymentController } from './controllers/payment.controller';
import { PaymentService } from './services/payment.service';
import { SharingSchedule } from './entitites/sharing-schedule.entity';
import { SharingScheduleController } from './controllers/sharing-schedule.controller';
import { SharingScheduleService } from './services/sharing-schedule.service';
import { ZoneVisit } from './entitites/zone-visit.entity';
import { ZoneAnalytics } from './entitites/zone-analytics.entity';
import { ZoneAnalyticsController } from './controllers/zone-analytics.controller';
import { ZoneAnalyticsService } from './services/zone-analytics.service';
import { PrivacySettingsService } from './services/privacy-settings.service';
import { PrivacySettingsController } from './controllers/privacy-settings.controller';
import { PrivacySettings } from './entitites/privacy-settings.entity';
import { ChatController } from './controllers/chat.controller';
import { ChatService } from './services/chat.service';
import { LocationVisibilityService } from './services/location-visibility.service';

const cookieSessionModule = CookieSessionModule.forRootAsync({
  inject: [Config],
  useFactory(config: Config) {
    return {
      session: { secret: config.sessionSecret() },
    };
  },
});

const queryFieldFilterModule = {
  provide: APP_FILTER,
  useClass: QueryFailedErrorFilter,
};

const genericErrorFilterModule = {
  provide: APP_FILTER,
  useClass: AxiosErrorFilter,
};

const classSerializerInterceptorModule = {
  provide: APP_INTERCEPTOR,
  useClass: ClassSerializerInterceptor,
};

const entities = [
  User,
  Family,
  FamilyMember,
  LocationHistory,
  SafeZone,
  Alert,
  SharingSchedule,
  ZoneAnalytics,
  ZoneVisit,
  PrivacySettings,
];
export const dbModule = TypeOrmModule.forRootAsync({
  useFactory: (config: Config) => ({
    type: 'postgres',
    host: config.databaseHost(),
    port: config.databasePort(),
    username: config.databaseUsername(),
    password: config.databasePassword(),
    database: config.databaseName(),
    entities: entities,
    synchronize: true,
    logging: false,
    ssl: config.databaseDisableSsl() != 'true',
    namingStrategy: new SnakeNamingStrategy(),
  }),
  inject: [Config],
});

@Module({
  imports: [
    UtilsModule,
    dbModule,
    UsersModule,
    cookieSessionModule,
    AuthModule,
    MailModule,
    TypeOrmModule.forFeature(entities),
  ],
  controllers: [
    HealthController,
    FamilyController,
    LocationController,
    AlertController,
    SafeZoneController,
    NotificationController,
    SubscriptionController,
    PaymentController,
    SharingScheduleController,
    ZoneAnalyticsController,
    PrivacySettingsController,
    ChatController,
  ],
  providers: [
    classSerializerInterceptorModule,
    genericErrorFilterModule,
    queryFieldFilterModule,
    AlertService,
    FamilyService,
    LocationService,
    SafeZoneService,
    NotificationService,
    SubscriptionService,
    PaymentService,
    SharingScheduleService,
    ZoneAnalyticsService,
    PrivacySettingsService,
    ChatService,
    LocationVisibilityService,
  ],
})
export class AppModule {}
