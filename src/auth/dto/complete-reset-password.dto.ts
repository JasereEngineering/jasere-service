import { IsString } from 'class-validator';
export class CompleteResetPasswordDto {
  @IsString()
  password: string;
  email?: string;
}
