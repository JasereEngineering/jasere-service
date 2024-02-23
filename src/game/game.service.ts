import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Game } from './entities/game.entity';
import { Repository } from 'typeorm';
import { CreateGameDto } from './dto/create-game.dto';
import { CreateGame } from './entities/create-game.entity';

@Injectable()
export class GameService {
  constructor(
    @InjectRepository(Game) private gameRepository: Repository<Game>,
    @InjectRepository(CreateGame)
    private createGameRepository: Repository<CreateGame>,
  ) {}
  private async getSystemGames(): Promise<Game[]> {
    return this.gameRepository.find();
  }
  private async getSystemGameByGameId(id: number): Promise<Game> {
    return this.gameRepository.findOneBy({ id });
  }
  private async isGameToCreateActive(
    createGameDto: CreateGameDto,
  ): Promise<boolean> {
    const { game_id, user_id } = createGameDto;
    const isActiveGameExist = await this.createGameRepository.find({
      select: {
        game_id: true,
      },
      where: {
        game_id,
        user_id,
        isActive: true,
      },
    });
    return isActiveGameExist ? true : false;
  }
  async setupGame(createGameDto: CreateGameDto): Promise<CreateGame> {
    const { game_id } = createGameDto;
    const game = await this.getSystemGameByGameId(game_id);
    if (!game) throw new BadRequestException();
    const isActiveGameExist = await this.isGameToCreateActive(createGameDto);
    if (isActiveGameExist)
      throw new ConflictException(`this game session already exists. `);
    const createGame = await this.createGameRepository.save(createGameDto);
    if (!createGame) throw new BadRequestException();

    return createGame;
  }
}
