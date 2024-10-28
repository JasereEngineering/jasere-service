import { Repository } from 'typeorm';
import { Game } from '../game';
import { IGameSetup } from '../interface/igamesetup.interface';
import { CreateGameDto } from '../dto/create-game.dto';
import { CreateGame } from '../entities/create-game.entity';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotImplementedException,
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
// import { TriviaManager } from '../trivia/trivia-manager';
// import { GameOptions } from '../enum/game.enum';
import { Result } from '../types/gameresult.type';
import { CreateGameCategoryDto } from '../dto/create-game-category.dto';
import { plainToInstance } from 'class-transformer';
import { ScrambledTriviaDto } from '../dto/scrambled-trivia.dto';
// import { TriviaDto } from '../dto/trivia.dto';
// import { CompleteCategoryDto } from '../dto/complete-category.dto';
import {
  CreateGameResponse,
  GameCategoryResponse,
} from '../types/gameresponse.type';
import { GamePlayer } from 'src/game-player-manager/entities/game-player.entity';
import { GameLevel } from '../entities/game-level.entity';
import { Game as GameEntity } from '../entities/game.entity';
import { GameBrand, ScrambledWordsGameType } from 'src/types/game-brand.type';
import { CorrectTriviaManager } from '../trivia/correct-trivia-manager';
import { GameCategoryRepository } from '../repository/game-category.repository';
import { TriviaManager } from '../trivia/trivia-manager';
import { GameOptions } from '../enum/game.enum';

@Injectable()
export class CorrectGame extends Game {
  constructor(
    private readonly triviaManagerService: TriviaManager,
    private readonly correctTriviaManager: CorrectTriviaManager,
    helperService: HelperService,
    @InjectRepository(CreateGame) createGameRepository: Repository<CreateGame>,
    @InjectRepository(Trivia)
    private readonly triviaRepository: Repository<Trivia>,
    @InjectRepository(GameResult)
    private readonly gameResultRepository: Repository<GameResult>,
    private readonly gameCategoryRepository: GameCategoryRepository,
    @InjectRepository(GamePlayer)
    private readonly gamePlayerRepository: Repository<GamePlayer>,
    @InjectRepository(GameLevel) gameLevelRepository: Repository<GameLevel>,
    @InjectRepository(GameEntity) gameRepository: Repository<GameEntity>,
  ) {
    super(
      helperService,
      createGameRepository,
      gameLevelRepository,
      gameRepository,
    );
  }
  public async createGame(
    createGameDto: CreateGameDto,
  ): Promise<CreateGameResponse> {
    const { name, category_id, difficulty_level } = createGameDto;
    if (!category_id)
      throw new BadRequestException(
        `category cannot be null. make sure a category is selected. `,
      );
    const isGameCreated = await this.isGameAlreadyCreated(
      createGameDto,
      this.createGameRepository,
    );
    const isActiveGameExist = await this.isGameToCreateActive(
      createGameDto,
      this.createGameRepository,
    );
    if (isGameCreated)
      throw new BadRequestException(
        `cannot create game with the same name for the same game. `,
      );
    if (isActiveGameExist)
      throw new ConflictException(`this game session already exists. `);

    const category = await this.gameCategoryRepository.findOneBy({
      category_id,
    });
    const { questions_per_game } = category;
    const trivia = await this.correctTriviaManager.load(
      category_id,
      questions_per_game,
      difficulty_level,
    );
    const time = (JSON.parse(trivia) || []).reduce((acc, value) => {
      const { time } = value;
      return acc + Number.parseInt(time);
    }, 0); //computes the time for each of the trivias
    const game_pin = this.generateGamePin();
    const createGame = await this.createGameRepository.save({
      ...createGameDto,
      game_pin,
      trivia,
      time,
    });
    if (!createGame)
      throw new BadRequestException(`error in setting up ${name}`);

    return {
      message: `${name} has been created succesfully. `,
      data: createGame,
    };
  }
  public async loadCategories(params: {
    game_id: number;
    type: string;
  }): Promise<GameCategory[]> {
    const { game_id, type } = params;
    if (!game_id)
      throw new BadRequestException(`this game could not be found. `);
    const categories = await this.gameCategoryRepository.find({
      game_id,
      type,
      isActive: true,
    });
    if (!categories)
      throw new BadRequestException(`not able to return list of categories. `);
    return categories;
  }
  private getCategoryById = async (category_id): Promise<GameCategory> => {
    return plainToInstance(
      GameCategory,
      await this.gameCategoryRepository.findOneBy({ category_id }),
    );
  };
  public loadGameData = async (
    createdGame: CreateGame,
  ): Promise<string | any> => {
    if (!createdGame) return;
    const { category_id } = createdGame;
    const category = await this.getCategoryById(category_id);
    return await this.mainLoadGameData(createdGame, category);
  };
  public pollResult = async (
    pollResultDto: PollResultDto<ScrambledWordsGameType>,
  ): Promise<GameResult> => {
    const { player_name, game_session_id, info } = pollResultDto;
    const { trivia_id, selected_answer } = info;
    const question = await this.correctTriviaManager.getById(trivia_id);
    if (!question) return null;
    const { answer } = question;

    const is_correct =
      selected_answer.toLowerCase() === answer.toLowerCase() || false;
    const updatedInfo = { ...info, answer, is_correct };
    const game = await this.createGameRepository.findOneBy({ game_session_id });
    const { game_pin } = game;
    const result = await this.gameResultRepository.findOneBy({
      player_name,
      game_session_id,
    });
    const { avatar } = (await this.gamePlayerRepository.findOneBy({
      game_pin,
      player_name,
    })) || { avatar: null };

    if (!result) {
      const poll = {
        ...pollResultDto,
        avatar,
        polls: JSON.stringify([updatedInfo]),
      };
      return await this.gameResultRepository.save(poll);
    }
    const { polls } = result;
    const parsedPolls = JSON.parse(polls) || [];
    const { transition_id } = parsedPolls;
    const pollIndex = parsedPolls.findIndex(
      (poll) => poll.transition_id === transition_id,
    );

    if (pollIndex <= 0) parsedPolls.push(updatedInfo);
    else parsedPolls[pollIndex] = updatedInfo;
    return await this.gameResultRepository.save({
      ...result,
      polls: JSON.stringify(parsedPolls || ''),
    });
  };
  public createGameTrivias(
    scrambledTriviasDto: ScrambledTriviaDto,
  ): Promise<Trivia> {
    throw new NotImplementedException();
  }
  public retrieveResult = async (game_session_id: string): Promise<Result> => {
    const results = await this.gameResultRepository.findBy({ game_session_id });
    if (!results) return;
    let players = [];
    const { GAME_POINT, TIME_DEPENDANT } = GameOptions;
    const resultMap = new Map();
    results.forEach((result) => {
      const { polls, player_name, avatar } = result;
      const parsedPolls = JSON.parse(polls);
      resultMap[player_name] = {
        avatar,
        total_points: parsedPolls.reduce((acc, value) => {
          const { is_correct, time_to_answer } = value;
          return is_correct
            ? acc +
                GAME_POINT +
                Math.round(
                  TIME_DEPENDANT / (!time_to_answer ? 1 : time_to_answer),
                )
            : acc;
        }, 0),
      };
    });

    for (const key in resultMap) {
      const value = resultMap[key];
      const { avatar, total_points } = value;
      players = [
        ...players,
        {
          player_name: key,
          avatar,
          point: total_points,
        },
      ];
    }
    return {
      game_session_id,
      data: players.sort((a, b) => (a.point < b.point ? 1 : -1)),
    };
  };
  createCustomCategory(
    createGameCategory: CreateGameCategoryDto,
  ): Promise<GameCategoryResponse> {
    throw new NotImplementedException();
  }
}
