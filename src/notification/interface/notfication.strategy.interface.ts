import { SendMailerType, SendSMSType } from '../type/notification.type';

export interface NotificationStrategy {
  sendNotification(payload: SendMailerType | SendSMSType): Promise<void>;
}
