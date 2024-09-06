import { Injectable } from '@nestjs/common';
import { NotificationMessageBuilderStrategy } from './interface/notification-builder.strategy.interface';
import { OnboardingNotificationBuilderStrategy } from './onboarding-notification-builder.strategy';
import { PasswordResetNotificationBuilderStrategy } from './password-reset-notification-builder.strategy';

@Injectable()
export class NotificationMessageBuilder {
  private resolvedNotificationMessageBuilderStrategy: NotificationMessageBuilderStrategy;
  constructor(
    private readonly onboardingNotificationMessageBuilder: OnboardingNotificationBuilderStrategy,
    private readonly passwordResetNotificationMessageBuilder: PasswordResetNotificationBuilderStrategy,
  ) {}

  private setNotificationBuilderStrategy(builderType: string) {
    const resolvedNotificationMessageBuilderStrategy = {
      onboarding: this.onboardingNotificationMessageBuilder,
      'password-reset': this.passwordResetNotificationMessageBuilder,
    };
    this.resolvedNotificationMessageBuilderStrategy =
      resolvedNotificationMessageBuilderStrategy[builderType];
  }
  public buildEmail = (messageParams): string => {
    const { type } = messageParams;
    this.setNotificationBuilderStrategy(type);
    return this.resolvedNotificationMessageBuilderStrategy.buildEmail(
      messageParams,
    );
  };
}
