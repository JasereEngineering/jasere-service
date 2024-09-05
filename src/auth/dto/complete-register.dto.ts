import { IsString } from 'class-validator';
export class CompleteRegisterDto {
  @IsString()
  password: string;
}
