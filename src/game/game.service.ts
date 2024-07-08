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
import { PollResultDto } from './dto/poll-result.dto';
import { GameResult } from './entities/game-result.entity';
import { GameManager } from './game-manager/gamemanager';
import { GameResolver } from './game-resolver/gameresolver';
import { CategoryManager } from './game-manager/categorymanager';

@Injectable()
export class GameService {
  private resolvedCategoryBasedGame;

  constructor(
    @InjectRepository(CreateGame)
    private createGameRepository: Repository<CreateGame>,
    @InjectRepository(GameCategory)
    private gameCategoryRepository: Repository<GameCategory>,
    @InjectRepository(GameResult)
    private gameResultRepository: Repository<GameResult>,
    private readonly helperService: HelperService,
    private readonly gameManager: GameManager,
    private readonly gameResolver: GameResolver,
    private readonly categoryManager: CategoryManager,
  ) {}
  private async getCreatedGameByGamePin(game_pin: string) {
    return this.createGameRepository.findOne({
      where: {
        game_pin,
        isActive: true,
      },
    });
  }
  private async computeGameType(game_id: number): Promise<void> {
    const game = await this.gameManager.getGame(game_id);
    const resolvedGame = await this.gameResolver.load(game);
    if (!resolvedGame)
      throw new InternalServerErrorException(
        'unable to resolve the game type. ',
      );

    this.resolvedCategoryBasedGame = resolvedGame;
    this.gameManager.setGameStrategy(resolvedGame);
  }
  async createGame(createGameDto: CreateGameDto): Promise<CreateGame | void> {
    const { game_id } = createGameDto;
    await this.computeGameType(game_id);
    return this.gameManager.createGame(
      createGameDto,
      this.createGameRepository,
    );
  }
  public getGameCategoriesBySession = async (
    game_id: number,
  ): Promise<GameCategory[] | void> => {
    await this.computeGameType(game_id);
    return this.categoryManager.loadCategories(
      game_id,
      this.resolvedCategoryBasedGame,
    );
  };
  public chooseGameCatgory = async (
    chooseGameCategoryDto: ChooseGameCategoryDto,
    game_session_id: string,
  ): Promise<CreateGame> => {
    const { game_id } = chooseGameCategoryDto;
    await this.computeGameType(game_id);
    return this.categoryManager.chooseCategory(
      this.resolvedCategoryBasedGame,
      chooseGameCategoryDto,
      game_session_id,
      this.gameCategoryRepository,
      this.createGameRepository,
    );
  };

  public startGame = (startGameDto: StartGameDto): string => '';
  public getAllGames = async (): Promise<Game[]> =>
    await this.gameManager.getAllGames();
  public getGameByGameId = async (game_id): Promise<Game> =>
    this.gameManager.getGame(game_id);

  async findGameByPin(joinGameDto: JoinGameDto): Promise<CreateGame> {
    const { game_pin } = joinGameDto;
    const createdGame = await this.getCreatedGameByGamePin(game_pin);
    return createdGame;
  }
  async pollResult(pollResultDto: PollResultDto) {
    const { game_session_id } = pollResultDto;
    // const isValidGameSessionId = await this.getCreatedGameBySessionId(
    //   game_session_id,
    // );

    const isValidGameSessionId = { game_id: 1 };
    if (!isValidGameSessionId) return false;

    const { game_id } = isValidGameSessionId;
    const saveResult = await this.gameResultRepository.save({
      ...pollResultDto,
      game_id,
    });
    return saveResult ? true : false;
  }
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
