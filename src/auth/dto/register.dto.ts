import { IsEmail, IsString } from 'class-validator';
export class RegisterDto {
  @IsString()
  username: string;
  @IsString()
  @IsEmail()
  email: string;
  gender?: number;
  user_id?: string;
  verification_id?: string;
}
