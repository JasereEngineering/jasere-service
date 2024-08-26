import { Injectable } from '@nestjs/common';
import { NotificationStrategy } from './interface/notfication.strategy.interface';

@Injectable()
export class EmailNotificationStrategy implements NotificationStrategy {
  public sendNotification = async (): Promise<void> => {
    console.log('sending email notification. ');
  };
}
