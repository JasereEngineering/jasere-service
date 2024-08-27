import { Injectable } from '@nestjs/common';
import { NotificationStrategy } from './interface/notfication.strategy.interface';
import * as sgMail from '@sendgrid/mail';
import { SendMailerType, SendSMSType } from './type/notification.type';
import { ConfigService } from 'src/config/config.service';

@Injectable()
export class EmailNotificationStrategy implements NotificationStrategy {
  private sent: boolean;
  constructor(private readonly configService: ConfigService) {}
  async sendMail(payload: SendMailerType) {
    const { to, subject, text, html, from } = payload;
    return;

    sgMail.setApiKey(this.configService.get('SENDGRID_API_KEY') || '');

    const msg = {
      to,
      from,
      subject,
      text,
      html,
    };

    sgMail
      .send(msg)
      .then((data) => {
        console.log(data);
        this.sent = true;
      })
      .catch((error) => {
        console.log(JSON.stringify(error.response.body));
        this.sent = false;
      });
  }

  public sendNotification = async <T>(payload: T): Promise<void> => {
    const mutatedPayload = payload as SendMailerType;
    await this.sendMail(mutatedPayload);
  };
}
