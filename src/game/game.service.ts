import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Game } from './entities/game.entity';
import { Repository } from 'typeorm';
import { CreateGameDto } from './dto/create-game.dto';
import { CreateGame } from './entities/create-game.entity';
import { GameCategory } from './entities/game-category.entity';
import { ChooseGameCategoryDto } from './dto/choose-game-category.dto';
import { HelperService } from 'src/helper/helper.service';

@Injectable()
export class GameService {
  constructor(
    @InjectRepository(Game) private gameRepository: Repository<Game>,
    @InjectRepository(CreateGame)
    private createGameRepository: Repository<CreateGame>,
    @InjectRepository(GameCategory)
    private gameCategoryRepository: Repository<GameCategory>,
    private readonly helperService: HelperService,
  ) {}
  private async getSystemGames(): Promise<Game[]> {
    return this.gameRepository.find();
  }
  private async getSystemGameByGameId(id: number): Promise<Game> {
    return this.gameRepository.findOneBy({ id });
  }
  private async getCreatedGameBySessionId(game_session_id: string) {
    return this.createGameRepository.findOneBy({ game_session_id });
  }
  private async isGameToCreateActive(
    createGameDto: CreateGameDto,
  ): Promise<boolean> {
    const { game_id, user_id } = createGameDto;
    const isActiveGameExist = await this.createGameRepository.find({
      select: {
        game_id: true,
      },
      where: {
        game_id,
        user_id,
        isActive: true,
      },
    });

    return isActiveGameExist.length > 0 ? true : false;
  }
  async setupGame(createGameDto: CreateGameDto): Promise<CreateGame> {
    const { game_id } = createGameDto;
    const game = await this.getSystemGameByGameId(game_id);
    if (!game) throw new BadRequestException(`this game does not exist`);
    const isActiveGameExist = await this.isGameToCreateActive(createGameDto);
    if (isActiveGameExist)
      throw new ConflictException(`this game session already exists. `);
    const createGame = await this.createGameRepository.save(createGameDto);
    if (!createGame) throw new BadRequestException();

    return createGame;
  }
  async getGameCategoriesBySession(
    game_session_id: string,
  ): Promise<GameCategory[]> {
    const { game_id } = await this.createGameRepository.findOneBy({
      game_session_id,
    });
    if (!game_id)
      throw new BadRequestException(`this game could not be found. `);
    const categories = await this.gameCategoryRepository.find({
      where: {
        game_id,
      },
    });
    if (!categories)
      throw new BadRequestException(`not able to return list of categories. `);
    return categories;
  }
  async chooseGameCatgory(
    chooseGameCategoryDto: ChooseGameCategoryDto,
    game_session_id: string,
  ) {
    const { category_id } = chooseGameCategoryDto;
    const category = await this.gameCategoryRepository.findOneBy({
      category_id,
    });
    if (!category)
      throw new BadRequestException(
        `wrong data. we couldn't find this category. `,
      );

    const game = await this.getCreatedGameBySessionId(game_session_id);
    if (!game) throw new BadRequestException(`this game does not exist. `);
    this.helperService.assignObject(game, chooseGameCategoryDto);

    return this.createGameRepository.save(game);
  }
}
