import { SendMailerType, SendSMSType } from '../type/notification.type';

export interface NotificationStrategy {
  sendNotification<T>(payload: T): Promise<void>;
}
