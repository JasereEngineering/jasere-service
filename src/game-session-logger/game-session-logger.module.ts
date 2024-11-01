import { Module } from '@nestjs/common';
import { GameSessionLoggerService } from './game-session-logger.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameSessionLog } from './entities/game-session-log.entity';
import { GameSessionLoggerRepository } from './game-session-logger.repository';

@Module({
  imports: [TypeOrmModule.forFeature([GameSessionLog])],
  providers: [GameSessionLoggerService, GameSessionLoggerRepository],
  exports: [GameSessionLoggerService],
})
export class GameSessionLoggerModule {}
