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

@Injectable()
export class ScrambledWords
  extends Game
  implements IGameSetup, ICategoryBasedGameSetup, IScrambledGame
{
  constructor(
    private readonly triviaManagerService: TriviaManager,
    helperService: HelperService,
    @InjectRepository(CreateGame) createGameRepository: Repository<CreateGame>,
    @InjectRepository(Trivia) triviaRepository: Repository<Trivia>,
  ) {
    super(helperService, createGameRepository, triviaRepository);
  }
  public async createGame(createGameDto: CreateGameDto): Promise<CreateGame> {
    const { name, category_id } = createGameDto;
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

    /*
    if trivia is empty, this could mean two things, either 
    the category id is invalid or the user is creating custom category
    */

    const trivia = await this.triviaManagerService.load(category_id);
    const game_pin = this.generateGamePin();
    const createGame = await this.createGameRepository.save({
      ...createGameDto,
      game_pin,
      trivia,
    });
    if (!createGame)
      throw new BadRequestException(`error in setting up ${name}`);

    return createGame;
  }
  public async loadCategories(
    game_id: number,
    gameCategoryRepository: Repository<GameCategory>,
  ): Promise<GameCategory[]> {
    console.log('load scambled word categories. ');
    if (!game_id)
      throw new BadRequestException(`this game could not be found. `);
    const categories = await gameCategoryRepository.find({
      where: {
        game_id,
      },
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
    game_id: number,
    pollResultDto: PollResultDto,
    gameResultRepository: Repository<GameResult>,
  ): Promise<GameResult> => {
    return await gameResultRepository.save({
      ...pollResultDto,
      game_id,
    });
  };
  public loadGameData = async (
    game_id: number,
    game_session_id: string,
  ): Promise<string> => {
    console.log(game_session_id);
    const game = await this.getCreatedGameBySessionId(game_session_id);
    console.log(game);
    //const trivia = this.getTrivia()
    return 'load game data for scrambled words';
  };
}
