import { GamePlayer } from '../entities/game-player.entity';

export interface IGamePlayerManager {
  add(player: any): void;
  get(condition: any): Promise<GamePlayer[]>;
}
