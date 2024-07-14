import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateGameDto } from '../dto/create-game.dto';
import { IGameSetup } from '../interface/igamesetup.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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

@Injectable()
export class GameManager {
  private gameStrategy: IGameSetup;
  constructor(
    @InjectRepository(Game) private gameRepository: Repository<Game>,
    @InjectRepository(GameResult)
    private gameResultRepository: Repository<GameResult>,
    @InjectRepository(GameLevel)
    private readonly gameLevelRepository: Repository<GameLevel>,
    @InjectRepository(CreateGame)
    private readonly createGameRepository: Repository<CreateGame>,
    private readonly gameResolver: GameResolver,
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
  ): Promise<CreateGame> => {
    return this.gameStrategy.createGame<Repository<CreateGame>>(
      createGameDto,
      createGameRepository,
    );
  };
  public getGame = async (id: number): Promise<Game> => {
    return this.gameRepository.findOneBy({ id });
  };
  public getAllGames = async (): Promise<Game[]> => {
    return plainToInstance(Game, await this.gameRepository.find());
  };
  public findGame = async (where: any): Promise<CreateGame> => {
    return this.createGameRepository.findOne({
      where,
    });
  };
  public pollResult = async (
    game_id: number,
    pollResultDto: PollResultDto,
  ): Promise<GameResult> => {
    return this.gameStrategy.pollResult(pollResultDto);
  };
  public getLevels = async (): Promise<GameLevel[]> => {
    const levels = await this.gameLevelRepository.find({
      order: { level_value: 'ASC' },
    });
    return plainToInstance(GameLevel, levels);
  };
  public retrieveResult = async (
    game_id: number,
    game_session_id: string,
  ): Promise<void> =>
    (await this.setGameStrategy(game_id)).retrieveResult(
      game_session_id,
      game_id,
    );
  public createCustomCategory = async (
    createGameCategory: CreateGameCategoryDto,
  ): Promise<GameCategory> => {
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
}
