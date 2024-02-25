import { IsNotEmpty, IsString } from 'class-validator';

export class StartGameDto {
  @IsString()
  @IsNotEmpty()
  game_session_id: string;
}
