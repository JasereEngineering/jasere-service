import { Repository } from 'typeorm';
import { GameCategory } from '../entities/game-category.entity';
import { ChooseGameCategoryDto } from '../dto/choose-game-category.dto';
import { CreateGame } from '../entities/create-game.entity';
import { GameCategoryResponse } from '../types/gameresponse.type';
import { CompleteCategoryDto } from '../dto/complete-category.dto';
import { IGameSetup } from './igamesetup.interface';

export interface ICategoryBasedGameSetup {
  chooseCategory(
    game_session_id: string,
    chooseGameCategoryDto: ChooseGameCategoryDto,
    gameCategoryRepository: Repository<GameCategory>,
    createGameRepository: Repository<CreateGame>,
  ): Promise<CreateGame>;
  loadCategories(
    params: { game_id: number; type: string },
    gameStrategy: IGameSetup,
  ): Promise<GameCategory[]>;
  // completeCategorySetup(
  //   category_id: GameCategory,
  //   completeCategorySetup: CompleteCategoryDto,
  // ): Promise<GameCategoryResponse>;
  getCategoryById(category_id: string): Promise<GameCategory>;
}
