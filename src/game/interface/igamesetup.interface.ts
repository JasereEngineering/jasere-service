import { Repository } from 'typeorm';
import { CreateGameDto } from '../dto/create-game.dto';
import { CreateGame } from '../entities/create-game.entity';
import { PollResultDto } from '../dto/poll-result.dto';
import { GameResult } from '../entities/game-result.entity';
import { GameCategory } from '../entities/game-category.entity';
import { ChooseGameCategoryDto } from '../dto/choose-game-category.dto';

export interface IGameSetup {
  createGame<T>(
    createGameDto: CreateGameDto,
    createGameRepository: Repository<CreateGame>,
  ): Promise<CreateGame>;
  pollResult(
    game_id: number,
    pollResultDto: PollResultDto,
    gameResultRepository: Repository<GameResult>,
  ): Promise<GameResult>;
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
}
