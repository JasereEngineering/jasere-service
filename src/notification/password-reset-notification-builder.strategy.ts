import { Injectable } from '@nestjs/common';
import { ConfigService } from 'src/config/config.service';
import { NotificationMessageBuilderStrategy } from './interface/notification-builder.strategy.interface';

@Injectable()
export class PasswordResetNotificationBuilderStrategy
  implements NotificationMessageBuilderStrategy
{
  constructor(private readonly configService: ConfigService) {}
  buildEmail(messageParams) {
    const { username, reset_id } = messageParams;
    const APP_URL = this.configService.get('APP_URL') || '';
    const APP_LOGO = this.configService.get('APP_LOGO') || '';
    const link = `${APP_URL}account/reset?reset_id=${reset_id}`;
    const companyName = this.configService.get('COMPANY_NAME') || '';
    return `<html lang="en">
    <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password Reset</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f7;
            color: #51545e;
            margin: 0;
            padding: 0;
        }

        .email-container {
            width: 100%;
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border: 1px solid #eaeaea;
            border-radius: 8px;
            overflow: hidden;
        }

        .email-header {
            padding: 20px;
            background-color: #007bff;
            color: #ffffff;
            text-align: center;
        }

        .email-header img {
            max-width: 150px;
            height: auto;
        }

        .email-body {
            padding: 20px;
        }

        .email-body h1 {
            font-size: 24px;
            margin-bottom: 20px;
            color: #333333;
        }

        .email-body p {
            font-size: 16px;
            line-height: 1.5;
            margin-bottom: 20px;
            color: #51545e;
        }

        .reset-button {
            display: block;
            width: 100%;
            max-width: 200px;
            margin: 0 auto;
            padding: 10px 20px;
            background-color: #007bff;
            color: #ffffff;
            text-align: center;
            text-decoration: none;
            border-radius: 5px;
            font-size: 16px;
        }

        .reset-button:hover {
            background-color: #0056b3;
        }

        .email-footer {
            padding: 20px;
            text-align: center;
            font-size: 14px;
            color: #a8aaaf;
            background-color: #f4f4f7;
        }

        .email-footer p {
            margin: 0;
        }

        .email-footer a {
            color: #007bff;
            text-decoration: none;
        }
    </style>
    </head>
    <body>
    <div class="email-container">
        <div class="email-header">
            <img src="${APP_LOGO}" alt="Jasere Company">
        </div>
        <div class="email-body">
            <h1>Password Reset Request</h1>
            <p>Hello ${username},</p>
            <p>We received a request to reset your password. Click the button below to reset your password:</p>
            <a href="${link}" class="reset-button">Reset Password</a>
            <p>If you did not request a password reset, please ignore this email. This password reset link will expire in 24 hours.</p>
        </div>
        <div class="email-footer">
            <p>&copy; 2024 ${companyName}. All rights reserved.</p>
            <p><a href="${APP_URL}">Visit our website</a></p>
        </div>
    </div>
    </body>
    </html>`;
  }
  buildSms = (messageParams: any) => '';
}
