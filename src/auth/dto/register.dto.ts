import { IsString } from 'class-validator';
export class RegisterDto {
  @IsString()
  username: string;
  @IsString()
  email: string;
  gender?: string;
  user_id?: string;
  verification_id?: string;
}
