import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateGameSetupDto {
  @IsNumber()
  game_id: number;
  @IsString()
  @IsNotEmpty()
  name: string;
  step: number;
}
