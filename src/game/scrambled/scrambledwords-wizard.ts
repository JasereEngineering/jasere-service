import { Repository } from 'typeorm';
import { Game } from '../game';
import { IGameSetup } from '../interface/igamesetup.interface';
import { CreateGameDto } from '../dto/create-game.dto';
import { CreateGame } from '../entities/create-game.entity';
import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { HelperService } from 'src/helper/helper.service';
import { ICategoryBasedGameSetup } from '../interface/icategorybasedgamesetup.interface';
import { GameCategory } from '../entities/game-category.entity';
import { Trivia } from '../entities/trivia.entity';
import { IScrambledGame } from '../interface/iscrambledgame.interface';
import { ChooseGameCategoryDto } from '../dto/choose-game-category.dto';
import { GameResult } from '../entities/game-result.entity';
import { PollResultDto } from '../dto/poll-result.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { TriviaManager } from '../trivia/trivia-manager';
import { GameOptions } from '../enum/game.enum';
import { Result } from '../types/gameresult.type';
import { CreateGameCategoryDto } from '../dto/create-game-category.dto';
import { plainToInstance } from 'class-transformer';
import { ScrambledTriviaDto } from '../dto/scrambled-trivia.dto';
import { TriviaDto } from '../dto/trivia.dto';
import { CompleteCategoryDto } from '../dto/complete-category.dto';
import {
  CreateGameResponse,
  GameCategoryResponse,
} from '../types/gameresponse.type';
import { GamePlayer } from 'src/game-player-manager/entities/game-player.entity';
import { GameLevel } from '../entities/game-level.entity';
import { Game as GameEntity } from '../entities/game.entity';
import { ScrambledWordsGameType } from 'src/types/game-brand.type';
import { CategoryManager } from '../game-manager/categorymanager';
import { GameCategoryRepository } from '../repository/game-category.repository';
import { GameWizardInterface } from '../core';
import { AbstractScrambledWordsWizardService } from './core';
import { AbstractException } from 'src/exception/application';
import { ExceptionOptions } from 'src/exception/value-object/enum';

@Injectable()
export class ScrambledWordsWizard
  implements GameWizardInterface, AbstractScrambledWordsWizardService
{
  constructor(
    @InjectRepository(CreateGame)
    private readonly createGameRepository: Repository<CreateGame>,
    @InjectRepository(GameCategory)
    private readonly gameCategoryRepository: Repository<GameCategory>,
    @InjectRepository(Trivia)
    private readonly triviaRepository: Repository<Trivia>,
    @InjectRepository(GameResult)
    private readonly gameResultRepository: Repository<GameResult>,
    @InjectRepository(GamePlayer)
    private readonly gamePlayerRepository: Repository<GamePlayer>,
    @InjectRepository(GameLevel) gameLevelRepository: Repository<GameLevel>,
    @InjectRepository(GameEntity) gameRepository: Repository<GameEntity>,
    private readonly exceptionService: AbstractException,
  ) {}

  public create = async (createGameDto: any): Promise<any> => {
    const { name } = createGameDto;
    const createGame = await this.createGameRepository.save({
      ...createGameDto,
    });
    if (!createGame)
      this.exceptionService.createException(
        `error in creating game`,
        ExceptionOptions.BAD_REQUEST,
      );
    return {
      message: `${name} has been created succesfully. `,
      data: createGame,
    };
  };
  public fetchGameSetupCategories = async (
    gameSessionId: string,
    userId: string,
  ): Promise<any> => {
    const categories = await this.gameCategoryRepository.find({
      where: {
        game_id: 1,
        isActive: true,
      },
      order: {
        category_name: 'ASC',
      },
    });
    const processedCategories = categories.map((category) => ({
      ...category,
      owner: category.owner !== 'admin' ? 'custom' : 'admin',
    }));

    return {
      message: `categories fetched successfully. `,
      data: processedCategories,
    };
  };
}
