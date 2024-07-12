import { CreateGameDto } from '../dto/create-game.dto';
import { Game } from '../game';
export interface IGameManager {
  createGame(): void;
}
