import { Injectable } from '@nestjs/common';
import { NotificationStrategy } from './interface/notfication.strategy.interface';
import { EmailNotificationStrategy } from './email.notification.strategy';
import { SendMailerType, SendSMSType } from './type/notification.type';

@Injectable()
export class NotificationService {
  private resolvedNotificationStrategy: NotificationStrategy;
  constructor(
    private readonly emailNotificationStrategy: EmailNotificationStrategy,
  ) {}

  private setNotificationStrategy(notificationType: string) {
    const notificationStrategy = {
      email: this.emailNotificationStrategy,
    };
    this.resolvedNotificationStrategy =
      notificationStrategy[(notificationType || '').toLowerCase()];
  }
  sendNotification(
    notificationTypes: string[],
    payload: SendMailerType | SendSMSType,
  ) {
    notificationTypes.forEach((notificationType) => {
      this.setNotificationStrategy(notificationType);
      notificationType &&
        this.resolvedNotificationStrategy.sendNotification(payload);
    });
  }
}
