import { IsString } from 'class-validator';
export class ResendNotificationDto {
  @IsString()
  email: string;
}
