import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { NotificationStrategy } from './interface/notfication.strategy.interface';
import {
  EmailPayload,
  SendMailerType,
  SendSMSType,
} from './type/notification.type';
import { ConfigService } from 'src/config/config.service';
import { DataManagerService } from 'src/data-manager/data-manager.service';
import { InjectRepository } from '@nestjs/typeorm';
import { NotificationLog } from './entities/notification-log.entity';
import { Repository } from 'typeorm';
import { ThirdPartyService } from 'src/third-party/third-party.service';

@Injectable()
export class EmailNotificationStrategy implements NotificationStrategy {
  constructor(
    private readonly configService: ConfigService,
    private readonly dataManager: DataManagerService,
    private readonly thirdPartyService: ThirdPartyService,
    @InjectRepository(NotificationLog)
    private notficationLogRepository: Repository<NotificationLog>,
  ) {}
  private sendMail = async (payload: SendMailerType) => {
    try {
      const emailNotificationSwitch = this.configService.get(
        'EMAIL_NOTIFICATION_SWITCH',
      );
      if (!emailNotificationSwitch || emailNotificationSwitch === `false`)
        return;
      await this.dataManager.insert(this.notficationLogRepository, {
        payload: JSON.stringify(payload),
        sent: false,
      });
      const apiKey = this.configService.get('BREVO_MAIL_API_KEY');
      const endPoint = this.configService.get('BREVO_MAIL_END_POINT');
      const headers = {
        accept: 'application/json',
        'Content-Type': 'application/json',
        'api-key': apiKey,
      };

      const { type, ...emailPayload } = payload;
      const response = await this.thirdPartyService.post<EmailPayload>(
        endPoint,
        emailPayload,
        headers,
      );
      return response ? true : false;
    } catch (e) {
      throw new InternalServerErrorException(`Error occured: ${e.message}`);
    }
  };
  public sendNotification = async <T>(payload: T): Promise<void> => {
    const mutatedPayload = payload as SendMailerType;
    await this.sendMail(mutatedPayload);
  };
}
