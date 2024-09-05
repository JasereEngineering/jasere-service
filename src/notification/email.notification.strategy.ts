import { Injectable } from '@nestjs/common';
import { NotificationStrategy } from './interface/notfication.strategy.interface';
import * as sgMail from '@sendgrid/mail';
import { SendMailerType, SendSMSType } from './type/notification.type';
import { ConfigService } from 'src/config/config.service';
import { DataManagerService } from 'src/data-manager/data-manager.service';
import { InjectRepository } from '@nestjs/typeorm';
import { NotificationLog } from './entities/notification-log.entity';
import { Repository } from 'typeorm';

@Injectable()
export class EmailNotificationStrategy implements NotificationStrategy {
  constructor(
    private readonly configService: ConfigService,
    private readonly dataManager: DataManagerService,
    @InjectRepository(NotificationLog)
    private notficationLogRepository: Repository<NotificationLog>,
  ) {}
  async sendMail(payload: SendMailerType) {
    const notificationSwitch =
      this.configService.get('EMAIL_NOTIFICATION_SWITCH') || false;
    if (!notificationSwitch) return;
    const saveLog = await this.dataManager.insert(
      this.notficationLogRepository,
      {
        payload: JSON.stringify(payload),
        sent: false,
      },
    );
    const { identifiers } = saveLog;
    const { id } = identifiers.pop();
    const { to, subject, html, from } = payload;
    sgMail.setApiKey(this.configService.get('SENDGRID_API_KEY') || '');

    const msg = {
      to,
      from,
      subject,
      html,
    };

    sgMail
      .send(msg)
      .then((data) => {
        this.dataManager.update(
          this.notficationLogRepository,
          { sent: true },
          { id },
        );
      })
      .catch((error) => {
        console.error(JSON.stringify(error.response.body));
      });
  }
  public sendNotification = async <T>(payload: T): Promise<void> => {
    const mutatedPayload = payload as SendMailerType;
    await this.sendMail(mutatedPayload);
  };
}
