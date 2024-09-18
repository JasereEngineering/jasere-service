import { Injectable } from '@nestjs/common';
import { NotificationMessageBuilderStrategy } from './interface/notification-builder.strategy.interface';
import { OnboardingNotificationBuilderStrategy } from './onboarding-notification-builder.strategy';
import { PasswordResetNotificationBuilderStrategy } from './password-reset-notification-builder.strategy';

@Injectable()
export class NotificationMessageBuilderFactory {
  constructor(
    private readonly onboardingNotificationMessageBuilder: OnboardingNotificationBuilderStrategy,
    private readonly passwordResetNotificationMessageBuilder: PasswordResetNotificationBuilderStrategy,
  ) {}

  public createNotificationBuilder = (
    type: string,
  ): NotificationMessageBuilderStrategy => {
    const resolvedNotificationMessageBuilderStrategy = {
      onboarding: this.onboardingNotificationMessageBuilder,
      'password-reset': this.passwordResetNotificationMessageBuilder,
    };
    return resolvedNotificationMessageBuilderStrategy[type];
  };
}
