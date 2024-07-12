import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Game } from './entities/game.entity';
import { Repository } from 'typeorm';
import { CreateGameDto } from './dto/create-game.dto';
import { CreateGame } from './entities/create-game.entity';
import { GameCategory } from './entities/game-category.entity';
import { ChooseGameCategoryDto } from './dto/choose-game-category.dto';
import { HelperService } from 'src/helper/helper.service';
import { StartGameDto } from './dto/start-game.dto';
import { JoinGameDto } from './dto/join-game.dto';
import { GameResult } from './entities/game-result.entity';
import { GameManager } from './game-manager/gamemanager';
import { CategoryManager } from './game-manager/categorymanager';
import { GameLevel } from './entities/game-level.entity';

@Injectable()
export class GameService {
  constructor(
    @InjectRepository(CreateGame)
    private createGameRepository: Repository<CreateGame>,
    @InjectRepository(GameCategory)
    private gameCategoryRepository: Repository<GameCategory>,
    @InjectRepository(GameResult)
    private gameResultRepository: Repository<GameResult>,
    private readonly helperService: HelperService,
    private readonly gameManager: GameManager,
    private readonly categoryManager: CategoryManager,
  ) {}
  async createGame(createGameDto: CreateGameDto): Promise<CreateGame | void> {
    const { game_id } = createGameDto;
    await this.gameManager.setGameStrategy(game_id);
    return this.gameManager.createGame(
      createGameDto,
      this.createGameRepository,
    );
  }
  public getGameCategoriesBySession = async (
    game_id: number,
  ): Promise<GameCategory[] | void> => {
    const resolvedGame = await this.gameManager.setGameStrategy(game_id);
    return this.categoryManager.loadCategories(game_id, resolvedGame);
  };
  public chooseGameCatgory = async (
    chooseGameCategoryDto: ChooseGameCategoryDto,
    game_session_id: string,
  ): Promise<CreateGame> => {
    const { game_id } = chooseGameCategoryDto;
    const resolvedGame = await this.gameManager.setGameStrategy(game_id);
    return this.categoryManager.chooseCategory(
      resolvedGame,
      chooseGameCategoryDto,
      game_session_id,
      this.gameCategoryRepository,
      this.createGameRepository,
    );
  };

  public startGame = (startGameDto: StartGameDto): string => '';
  public getLevels = async (): Promise<GameLevel[]> =>
    await this.gameManager.getLevels();
  public getAllGames = async (): Promise<Game[]> =>
    await this.gameManager.getAllGames();
  public getGameByGameId = async (game_id): Promise<Game> =>
    this.gameManager.getGame(game_id);

  public findGameByPin = async (
    joinGameDto: JoinGameDto,
  ): Promise<CreateGame> => {
    const { game_pin } = joinGameDto;
    return await this.gameManager.findGameByPin(
      game_pin,
      this.createGameRepository,
    );
  };

  async getResults(game_session_id: string) {
    const POINT = 5;
    const results = await this.gameResultRepository.findBy({ game_session_id });
    if (!results) return [];

    let players = [];
    const resultMap = new Map();
    results.forEach((result) => {
      const { player_name, is_correct } = result;
      if (resultMap.has(player_name)) {
        const value = resultMap[player_name];
        resultMap[player_name] = is_correct ? value + POINT : value;
      } else resultMap[player_name] = is_correct ? POINT : 0;
    });

    for (const key in resultMap) {
      players = [
        ...players,
        {
          player_name: key,
          point: resultMap[key],
        },
      ];
    }

    return {
      game_session_id,
      results: players,
    };
  }
}
