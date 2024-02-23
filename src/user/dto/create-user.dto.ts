import { IsEmail, IsString, IsStrongPassword } from 'class-validator';

export class CreateUserDto {
  @IsString()
  username: string;
  @IsEmail()
  email: string;
  @IsStrongPassword()
  password: string;
  @IsString()
  firstName: string;
  @IsString()
  lastName: string;
  user_id?: string;
}
