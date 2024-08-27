import { Repository } from 'typeorm';
import { CreateGame } from './entities/create-game.entity';
import { CreateGameDto } from './dto/create-game.dto';
import { GameOptions } from './enum/game.enum';
import { GameLevel } from './entities/game-level.entity';
import { Game as GameEntity } from './entities/game.entity';
import { plainToInstance } from 'class-transformer';

export abstract class Game {
  protected helperService;
  protected createGameRepository;
  protected gameLevelRepository;
  protected gameRepository;
  constructor(
    helperService,
    createGameRepository,
    gameLevelRepository,
    gameRepository,
  ) {
    this.helperService = helperService;
    this.createGameRepository = createGameRepository;
    this.gameLevelRepository = gameLevelRepository;
    this.gameRepository = gameRepository;
  }

  protected async isGameAlreadyCreated(
    createGameDto: CreateGameDto,
    createGameRepository: Repository<CreateGame>,
  ): Promise<boolean> {
    // const { name, game_id } = createGameDto;
    // const createdGame = await createGameRepository.findOneBy({
    //   name,
    //   game_id,
    // });
    // return createdGame ? true : false;
    return false;
  }
  protected async isGameToCreateActive(
    createGameDto: CreateGameDto,
    createGameRepository: Repository<CreateGame>,
  ): Promise<boolean> {
    const { game_id, user_id, name } = createGameDto;
    const isActiveGameExist = await createGameRepository.find({
      select: {
        game_id: true,
      },
      where: {
        game_id,
        user_id,
        name,
        isActive: true,
      },
    });

    return isActiveGameExist.length > 0;
  }
  protected generateGamePin() {
    const { PIN_COUNT } = GameOptions;
    let i = 0;
    let gamePin = '';
    while (i < PIN_COUNT) {
      gamePin += this.helperService
        .generateRandomNumberFromArrayLength(9)
        .toString();
      i++;
    }
    return gamePin;
  }
  protected getCreatedGameBySessionId = async (
    game_session_id,
  ): Promise<CreateGame> => {
    return this.createGameRepository.findOneBy({ game_session_id });
  };
  protected getLevelById = async (level_value: number): Promise<GameLevel> => {
    return plainToInstance(
      GameLevel,
      await this.gameLevelRepository.findOneBy({ level_value }),
    );
  };
  protected getGame = async (id: number): Promise<GameEntity> =>
    this.gameRepository.findOneBy({ id });
}
