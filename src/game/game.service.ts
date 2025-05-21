import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Game } from './entities/game.entity';
import { Repository } from 'typeorm';
import { CreateGameDto } from './dto/create-game.dto';
import { CreateGame } from './entities/create-game.entity';
import { GameCategory } from './entities/game-category.entity';
import { ChooseGameCategoryDto } from './dto/choose-game-category.dto';
import { JoinGameDto } from './dto/join-game.dto';
import { GameManager } from './game-manager/gamemanager';
import { GameLevel } from './entities/game-level.entity';
import { CreateGameCategoryDto } from './dto/create-game-category.dto';
import { ScrambledTriviaDto } from './dto/scrambled-trivia.dto';
import { Trivia } from './entities/trivia.entity';
import { Result } from './types/gameresult.type';
import {
  CreateGameResponse,
  GameCategoryResponse,
} from './types/gameresponse.type';
import { TriviaManager } from './trivia/trivia-manager';
import { CorrectTriviaManager } from './trivia/correct-trivia-manager';
import { CreateGameSetupDto } from './dto/create-game-setup.dto';
import { GameSetupStepOptions } from './enum';
// import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';

@Injectable()
export class GameService {
  constructor(
    @InjectRepository(CreateGame)
    private createGameRepository: Repository<CreateGame>,
    @InjectRepository(GameCategory)
    private gameCategoryRepository: Repository<GameCategory>,
    private readonly gameManager: GameManager,
    private readonly triviaManager: TriviaManager,
    private readonly correctTriviaManager: CorrectTriviaManager,
  ) {}
  async createGame(
    createGameDto: CreateGameDto,
  ): Promise<CreateGameResponse | void> {
    const { game_id } = createGameDto;
    await this.gameManager.setGameStrategy(game_id);
    return this.gameManager.createGame(
      createGameDto,
      this.createGameRepository,
    );
  }
  public getGameCategories = async (params: {
    game_id: number;
    type: string;
  }): Promise<GameCategory[] | void> => {
    const { game_id } = params;
    return (await this.gameManager.setGameStrategy(game_id)).loadCategories(
      params,
    );
  };
  public chooseGameCatgory = async (
    chooseGameCategoryDto: ChooseGameCategoryDto,
    game_session_id: string,
  ): Promise<CreateGame> => {
    const { game_id } = chooseGameCategoryDto;
    return (await this.gameManager.setGameStrategy(game_id)).chooseCategory(
      game_session_id,
      chooseGameCategoryDto,
      this.gameCategoryRepository,
      this.createGameRepository,
    );
  };
  public getLevels = async (): Promise<GameLevel[]> =>
    await this.gameManager.getLevels();
  public getAllGames = async (): Promise<Game[]> => {
    return await this.gameManager.getAllGames();
  };
  public getGameByGameId = async (game_id: number): Promise<Game> =>
    this.gameManager.getGame(game_id);
  public createCustomCategory = async (
    createGameCategory: CreateGameCategoryDto,
  ): Promise<GameCategoryResponse> =>
    await this.gameManager.createCustomCategory(createGameCategory);
  public findGameByPin = async (
    joinGameDto: JoinGameDto,
  ): Promise<CreateGame> => {
    const { game_pin } = joinGameDto;
    return await this.gameManager.findGame({ game_pin });
  };
  public createScrambledTrivias = async (
    scrambledTriviasDto: ScrambledTriviaDto,
  ): Promise<Trivia> =>
    await this.gameManager.createGameTrivias(scrambledTriviasDto);

  public getResults = async (game_session_id: string): Promise<Result> => {
    return this.gameManager.retrieveResult(game_session_id);
  };
  public completeCategorySetup = async (
    category_id,
    completeCustomCategorySetup,
  ): Promise<GameCategoryResponse> => {
    const game_id = 1;
    return (
      await this.gameManager.setGameStrategy(game_id)
    ).completeCategorySetup(category_id, completeCustomCategorySetup);
  };
  public validateGame = async (game_pin): Promise<CreateGame> =>
    this.gameManager.validateGame(game_pin);
  public implementCache = async (): Promise<any> => {
    // this.cacheManager.set('testing-new-fish-test-6', 'testing-value6');
    // const cacheValue = await this.cacheManager.get('testing-new-fish-test-6');
    // //console.log(cacheValue);
    // return { response: 'test-response' };
  };
  public loadTriviaByCategoryId = async (
    category_id: string,
    difficulty_level: number,
  ) => {
    const scrambledTrivia = await this.triviaManager.load(
      category_id,
      0,
      difficulty_level,
    );
    if (!scrambledTrivia) {
      return await this.correctTriviaManager.load(
        category_id,
        0,
        difficulty_level,
      );
    }
    return scrambledTrivia;
  };
  public setupGameCreation = async (
    createtGameSetup: CreateGameSetupDto,
  ): Promise<any> => {
    const { game_id, step, name } = createtGameSetup;
    await this.gameManager.setGameStrategy(game_id);
    if (step === GameSetupStepOptions.STARTED) {
      return await this.gameManager.createGame(
        {
          game_id,
          name,
        },
        this.createGameRepository,
      );
    }
  };
}
