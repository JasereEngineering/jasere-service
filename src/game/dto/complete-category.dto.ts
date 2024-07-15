import { IsNumber } from 'class-validator';

export class CompleteCategoryDto {
  @IsNumber()
  points?: number;
  team_count?: number;
  player_count?: number;
}
