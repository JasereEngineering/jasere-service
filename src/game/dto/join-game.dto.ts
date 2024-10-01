import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';

export class JoinGameDto {
  @IsString()
  @IsNotEmpty()
  game_pin: string;
  @IsString()
  @IsNotEmpty()
  player_name: string;
  event?: string;
  game_data?: {
    trivia?: [];
    time?: number;
  };
  avatar?: string;
  @IsBoolean()
  proceed?: boolean;
  @IsString()
  user_id?: string;
}
