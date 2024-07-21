import { IsNotEmpty, IsString } from 'class-validator';
export class SignInDto {
  @IsString()
  username: string;
  @IsString()
  password: string;
  type?: string;
  redirect_code?: string;
}
