import { Injectable } from '@nestjs/common';
import { CreateGameDto } from './dto/create-game.dto';
import { AbstractGameWizardService, GameWizardInterface } from './core';
import { AbstractScrambledWordsWizardService } from './scrambled/core';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateGame } from './entities/create-game.entity';
import { CreateGameRepository } from './repository/create-game.repository';
import { AbstractException } from 'src/exception/application';
import { ExceptionOptions } from 'src/exception/value-object/enum';

@Injectable()
export class GameWizardService implements AbstractGameWizardService {
  private gameWizardInterface: GameWizardInterface;
  constructor(
    private readonly scrambledWordsGameWizard: AbstractScrambledWordsWizardService,
    private readonly exceptionService: AbstractException,
    @InjectRepository(CreateGame)
    private readonly createGameRepository: CreateGameRepository,
  ) {}
  private setGameWizardStrategy = async (game_id: number) => {
    this.gameWizardInterface = this.scrambledWordsGameWizard;
  };
  public setupGameCreation = async (
    createGameDto: CreateGameDto,
  ): Promise<any> => {
    const { game_id } = createGameDto;
    this.setGameWizardStrategy(game_id);
    const createGame = await this.gameWizardInterface.create(createGameDto);
    return createGame;
  };
  public fetchGameSetupCategories = async (
    gameSessionId: string,
    userId: string,
  ): Promise<any> => {
    const createdGame = await this.createGameRepository.findOneBy({
      game_session_id: gameSessionId,
    });
    if (!createdGame)
      this.exceptionService.createException(
        `can't find created game. `,
        ExceptionOptions.BAD_REQUEST,
      );
    const { game_id } = createdGame;
    this.setGameWizardStrategy(game_id);
    const categories = await this.gameWizardInterface.fetchGameSetupCategories(
      gameSessionId,
      userId,
    );
    return categories;
  };
}
