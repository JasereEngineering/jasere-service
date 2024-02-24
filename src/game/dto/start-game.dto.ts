import { IsString } from 'class-validator';

export class StartGameDto {
    @IsString()
    game_session_id: string;
}
