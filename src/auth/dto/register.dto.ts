import { IsEmail, IsString, MaxLength } from 'class-validator';
export class RegisterDto {
  @IsString()
  @MaxLength(20, { message: 'Username must not exceed 20 characters.' })
  username: string;
  @IsString()
  @IsEmail()
  email: string;
  gender?: number;
  user_id?: string;
  verification_id?: string;
}
