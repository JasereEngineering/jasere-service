import { IsString } from 'class-validator';

export class GameSessionLogDto {
  @IsString()
  game_pin: string;
  @IsString()
  player_name: string;
  event: any;
  payload: any;
  response: any;
}
