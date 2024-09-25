import { Injectable } from '@nestjs/common';
import { ConfigService } from 'src/config/config.service';
import { NotificationMessageBuilderStrategy } from './interface/notification-builder.strategy.interface';

@Injectable()
export class OnboardingNotificationBuilderStrategy
  implements NotificationMessageBuilderStrategy
{
  constructor(private readonly configService: ConfigService) {}
  buildEmail(messageParams) {
    const { username, verification_id } = messageParams;
    const APP_URL = this.configService.get('APP_URL') || '';
    const APP_LOGO = this.configService.get('APP_LOGO') || '';
    const verificationLink = `${APP_URL}account/verification?verification_id=${verification_id}`;
    const companyName = this.configService.get('COMPANY_NAME') || '';
    return `<html lang="en"><head>
    <meta charset="UTF-8">
     <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            padding: 20px;
            border: 1px solid #dddddd;
            border-radius: 8px;
        }
        .email-header {
            text-align: center;
            padding-bottom: 20px;
        }
        .email-header img {
            max-width: 150px;
            margin-bottom: 20px;
        }
        .email-body {
            font-size: 16px;
            color: #555555;
            line-height: 1.5;
        }
        .email-body p {
            margin-bottom: 20px;
        }
        .email-body a {
            display: inline-block;
            padding: 10px 20px;
            font-size: 16px;
            color: #ffffff;
            background-color: #007bff;
            border-radius: 4px;
            text-decoration: none;
        }
        .email-footer {
            font-size: 14px;
            color: #888888;
            text-align: center;
            padding-top: 20px;
        }
        .email-footer a {
            color: #007bff;
            text-decoration: none;
        }
    </style></head>
    <body>
    <div class="email-container">
        <div class="email-header">
            <img src="${APP_LOGO}" alt="${companyName} Logo">
        </div>
        <div class="email-body">
            <p>Dear ${username},</p>
            <p>Thank you for registering with Jasere! We’re excited to have you on board.</p>
            <p>To complete your registration and activate your account, please verify your email address by clicking the button below:</p>
            <p>
                <a href="${verificationLink}" target="_blank">Verify Email Address</a>
            </p>
            <p>If the button above doesn't work, copy and paste the following URL into your web browser:</p>
            <p>${verificationLink}</p>
            <p>Please note that this verification link will expire in 2 hours.</p>
            <p>If you did not create an account, please ignore this email.</p>
        </div>
        <div class="email-footer">
            <p>Thank you,<br>The Jasere Team</p>
            <p>Need help? Contact our support team at <a href="mailto:[Support Email]">support@jaseregames.com</a> or visit our <a href="#" target="_blank">Help Center</a>.</p>
        </div>
    </div>
    </body>
    </html>
`;
  }
  buildSms = (messageParams: any) => '';
}
