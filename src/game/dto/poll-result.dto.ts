import { IsNotEmpty, IsString } from 'class-validator';

export class PollResultDto {
  @IsString()
  @IsNotEmpty()
  game_session_id: string;
  game_id: number;
  player_name: string;
  is_correct: boolean;
  selected_answer: string;
  transtion: number;
  trivia_id?: string;
  answer: string;

}
