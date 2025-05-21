import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { EmailNotificationStrategy } from './email.notification.strategy';
import { ConfigModule } from 'src/config/config.module';
import { DataManagerModule } from 'src/data-manager/data-manager.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationLog } from './entities/notification-log.entity';
import { NotificationMessageBuilder } from './notification-message-builder';
import { OnboardingNotificationBuilderStrategy } from './onboarding-notification-builder.strategy';
import { PasswordResetNotificationBuilderStrategy } from './password-reset-notification-builder.strategy';
import { NotificationMessageBuilderFactory } from './notification-message-builder.factory';
import { ThirdPartyModule } from 'src/third-party/third-party.module';

@Module({
  imports: [
    ThirdPartyModule,
    ConfigModule.forRoot(process.env.NODE_ENV || 'development'),
    DataManagerModule,
    TypeOrmModule.forFeature([NotificationLog]),
  ],
  providers: [
    NotificationService,
    EmailNotificationStrategy,
    NotificationMessageBuilder,
    OnboardingNotificationBuilderStrategy,
    PasswordResetNotificationBuilderStrategy,
    NotificationMessageBuilderFactory,
  ],
  exports: [NotificationService, NotificationMessageBuilder],
})
export class NotificationModule {}
