import { Repository } from 'typeorm';
import { CreateGame } from './entities/create-game.entity';
import { CreateGameDto } from './dto/create-game.dto';
import { GameOptions } from './enum/game.enum';

export abstract class Game {
  protected helperService;
  constructor(helperService) {
    this.helperService = helperService;
  }

  protected async isGameAlreadyCreated(
    createGameDto: CreateGameDto,
    createGameRepository: Repository<CreateGame>,
  ): Promise<boolean> {
    const { name, game_id } = createGameDto;
    const createdGame = await createGameRepository.findOneBy({
      name,
      game_id,
    });
    return createdGame ? true : false;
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
    createGameRepository: Repository<CreateGame>,
  ): Promise<CreateGame> => {
    return createGameRepository.findOneBy({ game_session_id });
  };

}
