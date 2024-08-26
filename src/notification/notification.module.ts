import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { EmailNotificationStrategy } from './email.notification.strategy';

@Module({
  providers: [NotificationService, EmailNotificationStrategy],
  exports: [NotificationService],
})
export class NotificationModule {}
