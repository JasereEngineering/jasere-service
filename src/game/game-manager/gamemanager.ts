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
import { plainToClass, plainToInstance } from 'class-transformer';

@Injectable()
export class GameManager {
  private gameStrategy: IGameSetup;
  constructor(
    @InjectRepository(Game) private gameRepository: Repository<Game>,
    @InjectRepository(GameResult)
    private gameResultRepository: Repository<GameResult>,
    @InjectRepository(GameLevel)
    private readonly gameLevelRepository: Repository<GameLevel>,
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
  public async createGame(
    createGameDto: CreateGameDto,
    createGameRepository: Repository<CreateGame>,
  ): Promise<CreateGame> {
    return this.gameStrategy.createGame<Repository<CreateGame>>(
      createGameDto,
      createGameRepository,
    );
  }
  public async getGame(id: number): Promise<Game> {
    return this.gameRepository.findOneBy({ id });
  }
  public async getAllGames(): Promise<Game[]> {
    return plainToInstance(Game, await this.gameRepository.find());
  }
  public findGameByPin = async (
    game_pin: string,
    createGameRepository: Repository<CreateGame>,
  ): Promise<CreateGame> => {
    return createGameRepository.findOne({
      where: {
        game_pin,
        isActive: true,
      },
    });
  };
  public pollResult = async (
    game_id: number,
    pollResultDto: PollResultDto,
  ): Promise<GameResult> => {
    return this.gameStrategy.pollResult(
      game_id,
      pollResultDto,
      this.gameResultRepository,
    );
  };
  public getLevels = async (): Promise<GameLevel[]> => {
    const levels = await this.gameLevelRepository.find({
      order: { level_value: 'ASC' },
    });
    return plainToInstance(GameLevel, levels);
  };
}
