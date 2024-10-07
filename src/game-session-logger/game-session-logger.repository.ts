import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GameSessionLog } from './entities/game-session-log.entity';
import { GameSessionLogDto } from './dto/game-session-log.dto';

@Injectable()
export class GameSessionLoggerRepository {
  constructor(
    @InjectRepository(GameSessionLog)
    private readonly gameSessionLogRepository: Repository<GameSessionLog>,
  ) {}

  public create = async (gameSessionLogDto: GameSessionLogDto) =>
    this.gameSessionLogRepository.save(gameSessionLogDto);
  public find = async (condition: unknown, limit?: number) =>
    this.gameSessionLogRepository.find({
      where: condition,
      take: limit,
      order: {
        updatedAt: 'DESC',
      },
    });
  public findOneBy = async <T>(condition: T) =>
    this.gameSessionLogRepository.findOneBy(condition);
}
