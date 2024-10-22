import { InternalServerErrorException } from '@nestjs/common';
import { IGameSetup } from '../interface/igamesetup.interface';
import { GameResolver } from '../game-resolver/gameresolver';
import { Game } from '../entities/game.entity';

export abstract class Manager {
  protected gameStrategy: IGameSetup;
  protected gameRepository;
  protected gameResolver;
  constructor(gameRepository, gameResolver: GameResolver) {
    this.gameRepository = gameRepository;
    this.gameResolver = gameResolver;
  }
  public setGameStrategy = async (
    game_id: number,
    strategy?: IGameSetup,
  ): Promise<IGameSetup> => {
    const game = await this.getGame(game_id);
    const resolvedGame = await this.gameResolver.load(game);
    if (!resolvedGame)
      throw new InternalServerErrorException(
        'unable to resolve the game type. ',
      );
    this.gameStrategy = resolvedGame;
    return resolvedGame;
  };
  public getGame = async (id: number): Promise<Game> =>
    this.gameRepository.findOneBy({ id });
}
