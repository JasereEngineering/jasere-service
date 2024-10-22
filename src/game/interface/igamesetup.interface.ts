import { Repository } from 'typeorm';
import { CreateGameDto } from '../dto/create-game.dto';
import { CreateGame } from '../entities/create-game.entity';
import { PollResultDto } from '../dto/poll-result.dto';
import { GameResult } from '../entities/game-result.entity';
import { GameCategory } from '../entities/game-category.entity';
import { ChooseGameCategoryDto } from '../dto/choose-game-category.dto';
import { CreateGameCategoryDto } from '../dto/create-game-category.dto';
import { Trivia } from '../entities/trivia.entity';
import { ScrambledTriviaDto } from '../dto/scrambled-trivia.dto';
import { CompleteCategoryDto } from '../dto/complete-category.dto';
import { Result } from '../types/gameresult.type';
import {
  CreateGameResponse,
  GameCategoryResponse,
} from '../types/gameresponse.type';
import { GameBrand } from 'src/types/game-brand.type';

export interface IGameSetup {
  createGame<T>(
    createGameDto: CreateGameDto,
    createGameRepository: Repository<CreateGame>,
  ): Promise<CreateGameResponse>;
  pollResult(pollResultDto: PollResultDto<GameBrand>): Promise<GameResult>;
  retrieveResult(game_session_id: string, game_id: number): Promise<Result>;
  createCustomCategory(
    createGameCategory: CreateGameCategoryDto,
  ): Promise<GameCategoryResponse>;
  createGameTrivias(scrambledTriviasDto: ScrambledTriviaDto): Promise<Trivia>;
  loadGameData(
    createdGame: CreateGame,
    player_name?: string,
    event?: string,
  ): Promise<string | any>;
  fetchPlayers(prop: {
    game_pin: string;
    game_id: number;
    game_session_id: string;
  }): Promise<void>;
  getCategoryById(category_id: string): Promise<GameCategory>;
  createCategory(
    game_session_id: string,
    chooseGameCategoryDto: ChooseGameCategoryDto,
    gameCategoryRepository: Repository<GameCategory>,
    createGameRepository: Repository<CreateGame>,
  ): Promise<CreateGame>;
  loadCategories(params: {
    game_id: number;
    type: string;
  }): Promise<GameCategory[]>;
  chooseCategory(
    game_session_id: string,
    chooseGameCategoryDto: ChooseGameCategoryDto,
    gameCategoryRepository: Repository<GameCategory>,
    createGameRepository: Repository<CreateGame>,
  ): Promise<CreateGame>;
  completeCategorySetup(
    category_id: GameCategory,
    completeCategorySetup: CompleteCategoryDto,
  ): Promise<GameCategoryResponse>;
  cacheGameData(game_pin: string, game_data: { players }): void;
}
