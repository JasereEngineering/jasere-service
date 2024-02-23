import { Module } from '@nestjs/common';
import { GameController } from './game.controller';
import { GameService } from './game.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Game } from './entities/game.entity';
import { CreateGame } from './entities/create-game.entity';
import { HelperModule } from 'src/helper/helper.module';
import { LoggerModule } from 'src/logger/logger.module';

@Module({
  imports: [
    HelperModule,
    LoggerModule,
    TypeOrmModule.forFeature([Game, CreateGame]),
  ],
  controllers: [GameController],
  providers: [GameService],
  exports: [GameService],
})
export class GameModule {}
