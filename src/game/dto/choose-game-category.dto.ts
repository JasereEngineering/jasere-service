import { IsString } from 'class-validator';

export class ChooseGameCategoryDto {
  @IsString()
  category_id: string;
  game_id: number;
}
