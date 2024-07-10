import { BadRequestException, Injectable } from '@nestjs/common';
import { IGameSetup } from '../interface/igamesetup.interface';
import { ScrambledWords } from '../scrambled/scrambledwords';
import { Game } from '../entities/game.entity';
import { ICategoryBasedGameSetup } from '../interface/icategorybasedgamesetup.interface';

@Injectable()
export class GameResolver {
  constructor(private readonly scrambled: ScrambledWords) {}
  async load(game: Game): Promise<IGameSetup | null> {
    if (!game)
      throw new BadRequestException(
        `error in loading game because it doesn't exist`,
      );
    const { tag } = game;
    const gameList = {
      SCRAMBLED: this.scrambled,
    };
    return gameList[tag.toUpperCase()] || null;
  }
}
