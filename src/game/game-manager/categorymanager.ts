import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ICategoryBasedGameSetup } from '../interface/icategorybasedgamesetup.interface';
import { GameCategory } from '../entities/game-category.entity';
import { CreateGame } from '../entities/create-game.entity';
import { ChooseGameCategoryDto } from '../dto/choose-game-category.dto';

@Injectable()
export class CategoryManager {
  constructor(
    @InjectRepository(GameCategory)
    private gameCategoryRepository: Repository<GameCategory>,
  ) {}
  public async loadCategories(
    id: number,
    gameStrategy: ICategoryBasedGameSetup,
  ): Promise<GameCategory[] | void> {
    return gameStrategy.loadCategories(id, this.gameCategoryRepository);
  }
  public chooseCategory = async (
    gameStrategy: ICategoryBasedGameSetup,
    chooseGameCategoryDto: ChooseGameCategoryDto,
    game_session_id: string,
    gameCategoryRepository: Repository<GameCategory>,
    createGameRepository: Repository<CreateGame>,
  ): Promise<CreateGame> => {
    return gameStrategy.chooseCategory(
      game_session_id,
      chooseGameCategoryDto,
      gameCategoryRepository,
      createGameRepository,
    );
  };
}
