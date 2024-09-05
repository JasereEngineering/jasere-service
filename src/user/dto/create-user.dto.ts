import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class CreateUserDto {
  @IsString()
  username: string;
  @IsEmail()
  email: string;
  @IsNotEmpty()
  password: string;
  @IsString()
  firstName: string;
  @IsString()
  lastName: string;
  user_id?: string;
  type?: string;
  avatar?: string;
  bio?: string;
  verification_status?: boolean;
}
