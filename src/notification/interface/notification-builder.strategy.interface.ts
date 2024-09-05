import { SendMailerType, SendSMSType } from '../type/notification.type';

export interface NotificationMessageBuilderStrategy {
  buildEmail(messageParams): string;
  buildSms(messageParams): string;
}
