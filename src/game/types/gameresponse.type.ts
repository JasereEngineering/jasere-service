import { GameCategory } from '../entities/game-category.entity';

export type GameCategoryResponse = {
  message: string;
  data: GameCategory;
};
