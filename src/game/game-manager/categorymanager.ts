import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GameCategory } from '../entities/game-category.entity';
import { CreateGame } from '../entities/create-game.entity';
import { ChooseGameCategoryDto } from '../dto/choose-game-category.dto';
import { IGameSetup } from '../interface/igamesetup.interface';

@Injectable()
export class CategoryManager {
  constructor(
    @InjectRepository(GameCategory)
    private gameCategoryRepository: Repository<GameCategory>,
  ) {}
  public async loadCategories(
    params: { game_id: number; type: string },
    gameStrategy: IGameSetup,
  ): Promise<GameCategory[] | void> {
    const { game_id } = params;
    return gameStrategy.loadCategories(params, this.gameCategoryRepository);
  }
  public chooseCategory = async (
    gameStrategy: IGameSetup,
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
  public getCategoryById = async (category_id): Promise<GameCategory> => {
    return await this.gameCategoryRepository.findOneBy({ category_id });
  };
}
