import { CreateGame } from '../entities/create-game.entity';
import { GameCategory } from '../entities/game-category.entity';

export type GameCategoryResponse = {
  message: string;
  data: GameCategory;
};
export type CreateGameResponse = {
  message: string;
  data: CreateGame;
};
