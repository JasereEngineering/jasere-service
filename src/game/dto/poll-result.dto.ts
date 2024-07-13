import { IsNotEmpty, IsString } from 'class-validator';

export class PollResultDto {
  @IsString()
  @IsNotEmpty()
  game_session_id: string;
  game_id: number;
  player_name: string;
  info: {
    transition_id: string;
  };
  polls?: string;
}
