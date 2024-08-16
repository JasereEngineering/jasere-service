import { CreateGame } from 'src/game/entities/create-game.entity';
import { GamePlayer } from '../entities/game-player.entity';

export interface IGamePlayerManager {
  add(player: GamePlayer, createdGame: CreateGame): void;
  get(condition: any): Promise<GamePlayer[]>;
}
