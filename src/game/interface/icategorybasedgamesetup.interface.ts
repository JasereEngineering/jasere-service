import { Repository } from 'typeorm';
import { GameCategory } from '../entities/game-category.entity';
import { ChooseGameCategoryDto } from '../dto/choose-game-category.dto';
import { CreateGame } from '../entities/create-game.entity';

export interface ICategoryBasedGameSetup {
  chooseCategory(
    game_session_id: string,
    chooseGameCategoryDto: ChooseGameCategoryDto,
    gameCategoryRepository: Repository<GameCategory>,
    createGameRepository: Repository<CreateGame>,
  ): Promise<CreateGame>;
}
