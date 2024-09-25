import { Injectable } from '@nestjs/common';
import { NotificationMessageBuilderStrategy } from './interface/notification-builder.strategy.interface';
import { NotificationMessageBuilderFactory } from './notification-message-builder.factory';

@Injectable()
export class NotificationMessageBuilder {
  private resolvedNotificationMessageBuilderStrategy: NotificationMessageBuilderStrategy;
  constructor(
    private readonly notificationMessageBuilderFactory: NotificationMessageBuilderFactory,
  ) {}

  private setNotificationBuilderStrategy = (builderType: string): void => {
    this.resolvedNotificationMessageBuilderStrategy =
      this.notificationMessageBuilderFactory.createNotificationBuilder(
        builderType,
      );
  };
  public buildEmail = (messageParams): string => {
    const { type } = messageParams;
    this.setNotificationBuilderStrategy(type);
    return this.resolvedNotificationMessageBuilderStrategy.buildEmail(
      messageParams,
    );
  };
}
