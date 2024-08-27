import { Injectable } from '@nestjs/common';
import { NotificationStrategy } from './interface/notfication.strategy.interface';
import { EmailNotificationStrategy } from './email.notification.strategy';

@Injectable()
export class NotificationService {
  private resolvedNotificationStrategy: NotificationStrategy;
  constructor(
    private readonly emailNotificationStrategy: EmailNotificationStrategy,
  ) {}

  private setNotificationStrategy<T>(payload: T) {
    // resolve the correct strategy fro different notification mechanism
    this.resolvedNotificationStrategy = this.emailNotificationStrategy;
  }
  public sendNotification = <T>(payload: T): void => {
    this.setNotificationStrategy<T>(payload);
    this.resolvedNotificationStrategy.sendNotification<T>(payload);
  };
}
