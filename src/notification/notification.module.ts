import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { EmailNotificationStrategy } from './email.notification.strategy';
import { ConfigModule } from 'src/config/config.module';

@Module({
  imports: [ConfigModule.forRoot(process.env.NODE_ENV || 'development')],
  providers: [NotificationService, EmailNotificationStrategy],
  exports: [NotificationService],
})
export class NotificationModule {}
