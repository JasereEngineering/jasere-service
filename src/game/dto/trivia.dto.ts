import { IsNotEmpty, IsString } from 'class-validator';

export class TriviaDto {
  @IsString()
  category_id?: string;
  @IsString()
  @IsNotEmpty()
  question: string;
  answer: string;
  user_id?: string;
  time?: number;
}
