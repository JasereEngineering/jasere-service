import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Game } from './entities/game.entity';
import { Repository } from 'typeorm';

@Injectable()
export class GameService {
  constructor(
    @InjectRepository(Game) private gameRepository: Repository<Game>,
  ) {}
  private async getSystemGames(): Promise<Game[]> {
    return this.gameRepository.find();
  }
  private async getSystemGameByGameId(id: number): Promise<Game> {
    return this.gameRepository.findOneBy({ id });
  }
  async setupGame(id: number) {
    const game = await this.getSystemGameByGameId(id);
    if (!game) throw new BadRequestException();
  }
}
