import { Game } from '../game';
export interface IGameSetup {
  startGame(game: Game): void;
  deactivateGame(game: Game): void;
}
