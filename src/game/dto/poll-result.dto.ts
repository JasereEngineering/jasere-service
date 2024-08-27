import { IsNotEmpty, IsString } from 'class-validator';

export class PollResultDto<T> {
  @IsString()
  @IsNotEmpty()
  game_session_id: string;
  game_id?: number;
  player_name: string;
  event?: string;
  user_id?: string;
  info: T;
  polls?: string;
}
