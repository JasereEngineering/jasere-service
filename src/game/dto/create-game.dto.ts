import { IsNumber, IsString } from 'class-validator';

export class CreateGameDto {
  @IsNumber()
  game_id: number;
  @IsString()
  name: string;
}
