import { GamePlayer } from '../entities/game-player.entity';

export interface IGamePlayerManager {
  add(player: any): void;
  get(game_pin: string): Promise<GamePlayer[]>;
}
