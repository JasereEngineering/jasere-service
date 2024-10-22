import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GameCategory } from '../entities/game-category.entity';
import { CreateGame } from '../entities/create-game.entity';
import { ChooseGameCategoryDto } from '../dto/choose-game-category.dto';
import { IGameSetup } from '../interface/igamesetup.interface';
import { ICategoryBasedGameSetup } from '../interface/icategorybasedgamesetup.interface';
import { GameCategoryRepository } from '../repository/game-category.repository';
import { plainToInstance } from 'class-transformer';
import { HelperService } from 'src/helper/helper.service';
import { CreateGameRepository } from '../repository/create-game.repository';

@Injectable()
export class CategoryManager implements ICategoryBasedGameSetup {
  constructor(
    private readonly gameCatgeoryRepository: GameCategoryRepository,
    private readonly createGameRepository: CreateGameRepository,
    private readonly helperService: HelperService,
  ) {}
  public async loadCategories(
    params: { game_id: number; type: string },
    gameStrategy: IGameSetup,
  ): Promise<GameCategory[]> {
    return gameStrategy.loadCategories(params);
  }

  public chooseCategory = async (
    game_session_id: string,
    chooseGameCategoryDto: ChooseGameCategoryDto,
    gameCategoryRepository: Repository<GameCategory>,
    createGameRepository: Repository<CreateGame>,
  ): Promise<CreateGame> => {
    const { category_id } = chooseGameCategoryDto;
    const category = await gameCategoryRepository.findOneBy({
      category_id,
    });
    if (!category)
      throw new BadRequestException(
        `wrong data. we couldn't find this category. `,
      );

    const game = await this.createGameRepository.findOneBy(game_session_id);
    if (!game) throw new BadRequestException(`this game does not exist. `);
    this.helperService.assignObject(game, chooseGameCategoryDto);
    return createGameRepository.save(game);
  };
  public getCategoryById = async (category_id): Promise<GameCategory> =>
    plainToInstance(
      GameCategory,
      await this.gameCatgeoryRepository.findOneBy({ category_id }),
    );
}
