import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { CreateGameDto } from '../dto/create-game.dto';
import { IGameSetup } from '../interface/igamesetup.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Game } from '../entities/game.entity';
import { CreateGame } from '../entities/create-game.entity';
import { PollResultDto } from '../dto/poll-result.dto';
import { GameResult } from '../entities/game-result.entity';
import { GameResolver } from '../game-resolver/gameresolver';
import { GameLevel } from '../entities/game-level.entity';
import { plainToInstance } from 'class-transformer';
import { CreateGameCategoryDto } from '../dto/create-game-category.dto';
import { GameCategory } from '../entities/game-category.entity';
import { Trivia } from '../entities/trivia.entity';
import { ScrambledTriviaDto } from '../dto/scrambled-trivia.dto';
import { CategoryManager } from './categorymanager';
import { CompleteCategoryDto } from '../dto/complete-category.dto';
import { Result } from '../types/gameresult.type';
import {
  CreateGameResponse,
  GameCategoryResponse,
} from '../types/gameresponse.type';
import { GameBrand } from 'src/types/game-brand.type';
import { GameStatus } from '../enum/game.enum';
import { DataManagerService } from 'src/data-manager/data-manager.service';
import { CacheService } from 'src/cache/cache.service';
import { GameEvent } from '../entities/game-event.entity';

@Injectable()
export class GameManager {
  private gameStrategy: IGameSetup;
  constructor(
    @InjectRepository(Game) private gameRepository: Repository<Game>,
    @InjectRepository(GameLevel)
    private readonly gameLevelRepository: Repository<GameLevel>,
    @InjectRepository(CreateGame)
    private readonly createGameRepository: Repository<CreateGame>,
    @InjectRepository(GameEvent)
    private readonly gameEventRepository: Repository<GameEvent>,
    private readonly gameResolver: GameResolver,
    private readonly categoryManager: CategoryManager,
    private readonly dataManager: DataManagerService,
    private readonly cacheService: CacheService,
  ) {}
  async setGameStrategy(
    game_id: number,
    strategy?: IGameSetup,
  ): Promise<IGameSetup> {
    const game = await this.getGame(game_id);
    const resolvedGame = await this.gameResolver.load(game);
    if (!resolvedGame)
      throw new InternalServerErrorException(
        'unable to resolve the game type. ',
      );
    this.gameStrategy = resolvedGame;
    return resolvedGame;
  }
  public createGame = async (
    createGameDto: CreateGameDto,
    createGameRepository: Repository<CreateGame>,
  ): Promise<CreateGameResponse> => {
    return this.gameStrategy.createGame<Repository<CreateGame>>(
      createGameDto,
      createGameRepository,
    );
  };
  public getGame = async (id: number): Promise<Game> =>
    this.gameRepository.findOneBy({ id });
  public getAllGames = async (): Promise<Game[]> =>
    plainToInstance(Game, await this.gameRepository.find());
  public findGame = async (where: any): Promise<CreateGame> => {
    return this.createGameRepository.findOne({
      where,
    });
  };
  public pollResult = async (
    game_id: number,
    pollResultDto: PollResultDto<GameBrand>,
  ): Promise<GameResult> => {
    return this.gameStrategy.pollResult(pollResultDto);
  };
  public getLevels = async (): Promise<GameLevel[]> => {
    const levels = await this.gameLevelRepository.find({
      order: { level_value: 'ASC' },
    });
    return plainToInstance(GameLevel, levels);
  };
  public retrieveResult = async (game_session_id: string): Promise<Result> => {
    const createdGame = await this.createGameRepository.findOneBy({
      game_session_id,
    });
    if (!createdGame) return;
    const { game_id } = createdGame;
    return (await this.setGameStrategy(game_id)).retrieveResult(
      game_session_id,
      game_id,
    );
  };
  public createCustomCategory = async (
    createGameCategory: CreateGameCategoryDto,
  ): Promise<GameCategoryResponse> => {
    const { game_id } = createGameCategory;
    return (await this.setGameStrategy(game_id)).createCustomCategory(
      createGameCategory,
    );
  };
  public createGameTrivias = async (
    scrambledTriviasDto: ScrambledTriviaDto,
  ): Promise<Trivia> => {
    const { game_id } = scrambledTriviasDto;
    return (await this.setGameStrategy(game_id)).createGameTrivias(
      scrambledTriviasDto,
    );
  };
  public completeCategorySetup = async (
    category_id: string,
    completeCategorySetup: CompleteCategoryDto,
  ): Promise<GameCategoryResponse> => {
    const category = await this.categoryManager.getCategoryById(category_id);
    if (!category)
      throw new BadRequestException(
        'unable to load category. Invalid category id is supplied. ',
      );
    const { game_id } = category;
    if (!game_id)
      throw new BadRequestException('unable to load game with game id. ');
    return (await this.setGameStrategy(game_id)).completeCategorySetup(
      category,
      completeCategorySetup,
    );
  };
  public getCategoryById = async (
    category_id: string,
    game_id: number,
  ): Promise<GameCategory> => {
    return (await this.setGameStrategy(game_id)).getCategoryById(category_id);
  };
  public fetchPlayers = async ({ game_id, game_session_id }): Promise<void> =>
    (await this.setGameStrategy(game_id)).fetchPlayers(game_session_id);
  public loadGameData = async (
    createdGame: CreateGame,
    player_name?: string,
    event?: string,
  ): Promise<string | any> => {
    const { game_id } = createdGame;
    if (!game_id) return;
    return (await this.setGameStrategy(game_id)).loadGameData(
      createdGame,
      player_name,
      event,
    );
  };
  public startGame = async (game: CreateGame): Promise<CreateGame> => {
    const { STARTED } = GameStatus;
    return await this.createGameRepository.save({
      ...game,
      game_status: STARTED,
    });
  };
  public validateGame = async (game_pin): Promise<CreateGame> => {
    const createdGame = await this.dataManager.findOneBy<CreateGame>(
      this.createGameRepository,
      { game_pin, game_status: IsNull() },
    );
    if (!createdGame) throw new BadRequestException('invalid game pin');
    return createdGame;
  };
  public fetchLatestGameData = async (game_pin: string): Promise<any> => {
    return plainToInstance(
      GameEvent,
      await this.gameEventRepository.findOne({
        order: { createdAt: 'DESC' },
        where: {
          game_pin,
        },
      }),
    );
  };
  public hasGameStarted = async (game_pin: string): Promise<boolean> => {
    const { STARTED } = GameStatus;
    const game = await this.dataManager.findOneBy<CreateGame>(
      this.createGameRepository,
      { game_pin, game_status: STARTED },
    );
    if (game) return true;
    return false;
  };
}
