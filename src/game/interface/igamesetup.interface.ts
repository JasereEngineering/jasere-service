import { Repository } from 'typeorm';
import { CreateGameDto } from '../dto/create-game.dto';
import { Game } from '../game';
import { CreateGame } from '../entities/create-game.entity';
export interface IGameSetup {
  createGame<T>(
    createGameDto: CreateGameDto,
    createGameRepository: Repository<CreateGame>,
  ): void;
}
