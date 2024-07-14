import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateGameCategoryDto {
  @IsNumber()
  game_id: number;
  @IsString()
  @IsNotEmpty()
  category_name: string;
  questions_count?: number;
  questions_per_game?: number;
  rounds_per_game?: number;
  user_id: string;
  category_description?: string;
}
