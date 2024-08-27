import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class ScrambledTriviaDto {
  @IsNumber()
  @IsNotEmpty()
  game_id: number;
  @IsString()
  @IsNotEmpty()
  category_id: string;
  trivias?: [
    {
      question: string;
      answer: string;
      hint: string;
      category_id?: string;
    },
  ];
  user_id?: string;
}
