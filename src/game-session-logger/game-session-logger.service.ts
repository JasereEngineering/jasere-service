import { Injectable } from '@nestjs/common';
import { GameSessionLog } from './entities/game-session-log.entity';
import { GameSessionLoggerRepository } from './game-session-logger.repository';
import { GameSessionLogDto } from './dto/game-session-log.dto';

@Injectable()
export class GameSessionLoggerService {
  constructor(
    private readonly gameSessionLogRepository: GameSessionLoggerRepository,
  ) {}
  public logGameSession = async (
    gameSessionLogDto: GameSessionLogDto,
  ): Promise<GameSessionLog> =>
    await this.gameSessionLogRepository.create(gameSessionLogDto);
  public fetchLatestGameData = async (
    game_pin: string,
    player_name: string,
  ): Promise<GameSessionLog> => {
    const log = await this.gameSessionLogRepository.find(
      { game_pin, player_name },
      1,
    );
    if (!log || log.length === 0) return;
    return log.pop();
  };
  public fetchLatestGameStartEvent = async (
    game_pin: string,
    event: string,
  ): Promise<GameSessionLog> => {
    const log = await this.gameSessionLogRepository.find(
      { game_pin, event },
      1,
    );
    if (!log || log.length === 0) return;
    return log.pop();
  };
}
