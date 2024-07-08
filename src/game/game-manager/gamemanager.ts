import { Injectable } from '@nestjs/common';
import { CreateGameDto } from '../dto/create-game.dto';
import { IGameSetup } from '../interface/igamesetup.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Game } from '../entities/game.entity';
import { CreateGame } from '../entities/create-game.entity';
import { GameCategory } from '../entities/game-category.entity';

@Injectable()
export class GameManager {
  private gameStrategy: IGameSetup;
  constructor(
    @InjectRepository(Game) private gameRepository: Repository<Game>,
  ) {}
  setGameStrategy(strategy: IGameSetup) {
    this.gameStrategy = strategy;
  }
  public createGame(
    createGameDto: CreateGameDto,
    createGameRepository: Repository<CreateGame>,
  ) {
    console.log(this.gameStrategy);
    this.gameStrategy.createGame<Repository<CreateGame>>(
      createGameDto,
      createGameRepository,
    );
  }
  public async getGame(id: number): Promise<Game> {
    return this.gameRepository.findOneBy({ id });
  }
  public async getAllGames(): Promise<Game[]> {
    return this.gameRepository.find();
  }
}
