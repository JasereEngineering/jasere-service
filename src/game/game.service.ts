import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Game } from './entities/game.entity';
import { Repository } from 'typeorm';
import { CreateGameDto } from './dto/create-game.dto';
import { CreateGame } from './entities/create-game.entity';
import { GameCategory } from './entities/game-category.entity';
import { ChooseGameCategoryDto } from './dto/choose-game-category.dto';
import { HelperService } from 'src/helper/helper.service';
import { StartGameDto } from './dto/start-game.dto';
import { Trivia } from './entities/trivia.entity';
import { JoinGameDto } from './dto/join-game.dto';
import { PollResultDto } from './dto/poll-result.dto';
import { GameResult } from './entities/game-result.entity';
import { GameSetup } from './game-setup/gamesetup';
import { ScrambledWords } from './scrambled/scrambledwords';

@Injectable()
export class GameService {
  private pinCount = 6;
  private limit = 3;
  private gameId;

  constructor(
    private gamesetup: GameSetup,
    private scrambled: ScrambledWords,
    @InjectRepository(Game) private gameRepository: Repository<Game>,
    @InjectRepository(CreateGame)
    private createGameRepository: Repository<CreateGame>,
    @InjectRepository(GameCategory)
    private gameCategoryRepository: Repository<GameCategory>,
    @InjectRepository(Trivia) private triviaRepository: Repository<Trivia>,
    @InjectRepository(GameResult)
    private gameResultRepository: Repository<GameResult>,
    private readonly helperService: HelperService,
  ) {}
  private async getSystemGameByGameId(id: number): Promise<Game> {
    return this.gameRepository.findOneBy({ id });
  }
  private async getCreatedGameBySessionId(game_session_id: string) {
    return await this.createGameRepository.findOneBy({ game_session_id });
  }
  private async getCreatedGameByGamePin(game_pin: string) {
    return this.createGameRepository.findOne({
      where: {
        game_pin,
        isActive: true,
      },
    });
  }

  private async isGameToCreateActive(
    createGameDto: CreateGameDto,
  ): Promise<boolean> {
    const { game_id, user_id, name } = createGameDto;
    const isActiveGameExist = await this.createGameRepository.find({
      select: {
        game_id: true,
      },
      where: {
        game_id,
        user_id,
        name,
        isActive: true,
      },
    });

    return isActiveGameExist.length > 0;
  }
  private generateGamePin() {
    let i = 0;
    let gamePin = '';
    while (i < this.pinCount) {
      gamePin += this.helperService
        .generateRandomNumberFromArrayLength(9)
        .toString();
      i++;
    }
    return gamePin;
  }
  private async isGameAlreadyCreated(
    game_session_id: string,
  ): Promise<boolean> {
    const createdGame = await this.createGameRepository.findOneBy({
      game_session_id,
    });
    return createdGame ? true : false;
  }
  async setupGame(createGameDto: CreateGameDto): Promise<CreateGame> {
    const { game_id, name, game_session_id } = createGameDto;
    const game = await this.getSystemGameByGameId(game_id);
    const isDuplicate = await this.isGameAlreadyCreated(game_session_id);
    if (isDuplicate)
      throw new BadRequestException(
        `cannot create game with the same name for the same game. `,
      );
    if (!game) throw new BadRequestException(`this game does not exist`);
    const isActiveGameExist = await this.isGameToCreateActive(createGameDto);
    if (isActiveGameExist)
      throw new ConflictException(`this game session already exists. `);

    const createGame = await this.createGameRepository.save(createGameDto);
    if (!createGame)
      throw new BadRequestException(`error in setting up ${name}`);

    return createGame;
  }
  async getGameCategoriesBySession(game_id: string): Promise<GameCategory[]> {
    // const { game_id } = await this.createGameRepository.findOneBy({
    //   game_session_id,
    // });
    if (!game_id)
      throw new BadRequestException(`this game could not be found. `);
    const categories = await this.gameCategoryRepository.find({
      where: {
        game_id: Number.parseInt(game_id),
      },
    });
    if (!categories)
      throw new BadRequestException(`not able to return list of categories. `);
    return categories;
  }
  async chooseGameCatgory(
    chooseGameCategoryDto: ChooseGameCategoryDto,
    game_session_id: string,
  ) {
    const { category_id } = chooseGameCategoryDto;
    const category = await this.gameCategoryRepository.findOneBy({
      category_id,
    });
    if (!category)
      throw new BadRequestException(
        `wrong data. we couldn't find this category. `,
      );

    const game = await this.getCreatedGameBySessionId(game_session_id);
    if (!game) throw new BadRequestException(`this game does not exist. `);
    this.helperService.assignObject(game, chooseGameCategoryDto);

    return this.createGameRepository.save(game);
  }
  //async startGame(startGameDto: StartGameDto): Promise<CreateGame> {
  async startGame(startGameDto: StartGameDto) {
    // based on the dto value, we will determine what object to pass to initiate the game
    this.gamesetup.startGame(this.scrambled);
  }
  async getAllGames(): Promise<Game[]> {
    return this.gameRepository.find();
  }
  async findGameByPin(joinGameDto: JoinGameDto): Promise<CreateGame> {
    const { game_pin } = joinGameDto;
    const createdGame = await this.getCreatedGameByGamePin(game_pin);
    return createdGame;
  }
  async pollResult(pollResultDto: PollResultDto) {
    const { game_session_id } = pollResultDto;
    const isValidGameSessionId = await this.getCreatedGameBySessionId(
      game_session_id,
    );
    if (!isValidGameSessionId) return false;

    const { game_id } = isValidGameSessionId;
    const saveResult = await this.gameResultRepository.save({
      ...pollResultDto,
      game_id,
    });
    return saveResult ? true : false;
  }
  async getResults(game_session_id: string) {
    const POINT = 5;
    const results = await this.gameResultRepository.findBy({ game_session_id });
    if (!results) return [];

    let players = [];
    const resultMap = new Map();
    results.forEach((result) => {
      const { player_name, is_correct } = result;
      if (resultMap.has(player_name)) {
        const value = resultMap[player_name];
        resultMap[player_name] = is_correct ? value + POINT : value;
      } else resultMap[player_name] = is_correct ? POINT : 0;
    });

    for (const key in resultMap) {
      players = [
        ...players,
        {
          player_name: key,
          point: resultMap[key],
        },
      ];
    }

    return {
      game_session_id,
      results: players,
    };
  }
  async getTrivia(category_id) {
    const trivia = await this.triviaRepository.find({
      where: {
        category_id,
        isActive: true,
      },
    });
    return trivia;
  }
  async getGameByGameId(game_id) {
    const game = await this.gameRepository.findOneBy({ id: game_id });
    return game;
  }
}
