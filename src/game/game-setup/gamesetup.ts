import { Game } from '../game';
import { IGameSetup } from '../interfaces/igamesetup';

export class GameSetup implements IGameSetup {
  public startGame(game: Game) {
    game.startGame();
  }
  public deactivateGame(game: Game) {}
}
