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

export interface IGameSetup {
  createGame<T>(
    createGameDto: CreateGameDto,
    createGameRepository: Repository<CreateGame>,
  ): Promise<CreateGame>;
  pollResult(pollResultDto: PollResultDto): Promise<GameResult>;
  //loadGameData(game_id: number, game_session_id: string): Promise<string>;
  loadCategories(
    game_id: number,
    gameCategoryRepository: Repository<GameCategory>,
  ): void;
  chooseCategory(
    game_session_id: string,
    chooseGameCategoryDto: ChooseGameCategoryDto,
    gameCategoryRepository: Repository<GameCategory>,
    createGameRepository: Repository<CreateGame>,
  ): Promise<CreateGame>;
  retrieveResult(game_session_id: string, game_id: number): void;
  createCustomCategory(
    createGameCategory: CreateGameCategoryDto,
  ): Promise<GameCategory>;
  createGameTrivias(scrambledTriviasDto: ScrambledTriviaDto): Promise<Trivia>;
}
