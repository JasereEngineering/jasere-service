import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateGameDto {
  @IsNumber()
  game_id: number;
  @IsString()
  @IsNotEmpty()
  name: string;
  user_id?: string;
  game_session_id?: string;
  game_pin?: string;
  @IsString()
  @IsNotEmpty()
  category_id: string;
  trivia?: string;
  description?: string;
  player_count?: number;
  difficulty_level: number;
}
