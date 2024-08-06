import { BadRequestException, Injectable } from '@nestjs/common';
import { IGameSetup } from '../interface/igamesetup.interface';
import { ScrambledWords } from '../scrambled/scrambledwords';
import { Game } from '../entities/game.entity';
import { Lemon } from '../lemon/lemon';

@Injectable()
export class GameResolver {
  constructor(
    private readonly scrambled: ScrambledWords,
    private readonly lemon: Lemon,
  ) {}
  async load(game: Game): Promise<IGameSetup | null> {
    if (!game)
      throw new BadRequestException(
        `error in loading game because it doesn't exist`,
      );
    const { tag } = game;
    const gameList = {
      SCRAMBLED: this.scrambled,
      LEMON: this.lemon,
    };
    return gameList[tag.toUpperCase()] || null;
  }
}
