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

@Injectable()
export class ScrambledWords
  extends Game
  implements IGameSetup, ICategoryBasedGameSetup, IScrambledGame
{
  constructor(
    private readonly triviaManagerService: TriviaManager,
    helperService: HelperService,
    @InjectRepository(CreateGame) createGameRepository: Repository<CreateGame>,
    @InjectRepository(Trivia)
    private readonly triviaRepository: Repository<Trivia>,
    @InjectRepository(GameResult)
    private readonly gameResultRepository: Repository<GameResult>,
    @InjectRepository(GameCategory)
    private readonly gameCategoryRepository: Repository<GameCategory>,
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
    const trivia = await this.triviaManagerService.load(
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
  public async loadCategories(
    params: { game_id: number; type: string },
    gameCategoryRepository: Repository<GameCategory>,
  ): Promise<GameCategory[]> {
    const { game_id, type } = params;
    if (!game_id)
      throw new BadRequestException(`this game could not be found. `);
    const categories = await gameCategoryRepository.find({
      where: {
        game_id,
        type,
        isActive: true,
      },
      order: { category_name: 'ASC' },
    });
    if (!categories)
      throw new BadRequestException(`not able to return list of categories. `);
    return categories;
  }
  public getTrivia = async (category_id): Promise<Trivia[]> => {
    const trivia = await this.triviaRepository.find({
      where: {
        category_id,
        isActive: true,
      },
    });
    return trivia;
  };
  public chooseCategory = async (
    game_session_id: string,
    chooseGameCategoryDto: ChooseGameCategoryDto,
    gameCategoryRepository: Repository<GameCategory>,
    createGameRepository: Repository<CreateGame>,
  ): Promise<CreateGame> => {
    const { category_id } = chooseGameCategoryDto;
    const category = await gameCategoryRepository.findOneBy({
      category_id,
    });
    if (!category)
      throw new BadRequestException(
        `wrong data. we couldn't find this category. `,
      );

    const game = await this.getCreatedGameBySessionId(game_session_id);
    if (!game) throw new BadRequestException(`this game does not exist. `);
    this.helperService.assignObject(game, chooseGameCategoryDto);
    return createGameRepository.save(game);
  };
  public pollResult = async (
    pollResultDto: PollResultDto<ScrambledWordsGameType>,
  ): Promise<GameResult> => {
    const { player_name, game_session_id, info } = pollResultDto;
    const { trivia_id, selected_answer } = info;
    const question = await this.triviaManagerService.getById(trivia_id);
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
  public createCustomCategory = async (
    createGameCategory: CreateGameCategoryDto,
  ): Promise<GameCategoryResponse> => {
    const message = `category created successfully. `;
    const { category_name, user_id } = createGameCategory;
    const category = await this.gameCategoryRepository.findOneBy({
      category_name,
      user_id,
    });
    if (!category)
      return {
        message,
        data: await plainToInstance(
          GameCategory,
          this.gameCategoryRepository.save({
            ...createGameCategory,
            category_name: category_name.toLowerCase(),
          }),
        ),
      };

    const categoryDbKeys = Object.keys(category) || [];
    const categoryDtoKeys = Object.keys(createGameCategory) || [];

    for (const key of categoryDbKeys) {
      if (categoryDtoKeys.includes(key)) {
        category[key] =
          category[key] === createGameCategory[key]
            ? category[key]
            : createGameCategory[key];
      }
    }
    return {
      message,
      data: await plainToInstance(
        GameCategory,
        this.gameCategoryRepository.save(category),
      ),
    };
  };
  public createGameTrivias = async (
    scrambledTriviasDto: ScrambledTriviaDto,
  ): Promise<Trivia> => {
    const { trivias, category_id, user_id } = scrambledTriviasDto;
    const category = await this.gameCategoryRepository.findOneBy({
      category_id,
    });
    if (!category)
      throw new BadRequestException(
        'Invalid category supplied. Ensure the right category is selected. ',
      );
    const mutate = (trivia: TriviaDto) => {
      return { ...trivia, category_id, user_id };
    };
    const mutatedTrivias: TriviaDto[] = trivias.map(mutate);
    return plainToInstance(Trivia, this.triviaRepository.save(mutatedTrivias));
  };
  public completeCategorySetup = async (
    category: GameCategory,
    completeCategory: CompleteCategoryDto,
  ): Promise<GameCategoryResponse> => {
    if (!category) throw new BadRequestException('could not load category. ');
    const { points, team_count, player_count } = completeCategory;
    const updatedCategoryDto = {
      ...category,
      points,
      team_count,
      player_count,
    };
    return {
      message: `category setup completed successfully.`,
      data: await plainToInstance(
        GameCategory,
        this.gameCategoryRepository.save(updatedCategoryDto),
      ),
    };
  };
  public getCategoryById = async (category_id): Promise<GameCategory> => {
    return plainToInstance(
      GameCategory,
      await this.gameCategoryRepository.findOneBy({ category_id }),
    );
  };
  public loadGameData = async (
    createdGame: CreateGame,
  ): Promise<string | any> => {
    const { name, difficulty_level, category_id, game_id, game_session_id } =
      createdGame;
    const modified_difficulty_level = difficulty_level || 1;
    const game_level = await this.getLevelById(modified_difficulty_level);
    const category = await this.getCategoryById(category_id);

    const system_game = await this.getGame(game_id);
    const game_name = system_game.name || '';
    const { level } = game_level;
    const { category_name } = category;

    return {
      name,
      difficulty_level_id: modified_difficulty_level,
      difficulty_level: level,
      category_name,
      game_name,
      game_session_id,
    };
  };
  public fetchPlayers = async ({ game_pin }): Promise<void> => {};
  public cacheGameData = (
    game_pin: string,
    game_data: { players: any },
  ): void => {
    // console.log("testing" );
  };
}
