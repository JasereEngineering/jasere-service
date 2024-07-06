import { Module } from '@nestjs/common';
import { GameController } from './game.controller';
import { GameService } from './game.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Game } from './entities/game.entity';
import { CreateGame } from './entities/create-game.entity';
import { HelperModule } from 'src/helper/helper.module';
import { LoggerModule } from 'src/logger/logger.module';
import { CryptographyModule } from 'src/cryptography/cryptography.module';
import { GameCategory } from './entities/game-category.entity';
import { Trivia } from './entities/trivia.entity';
import { GameGateway } from './game.gateway';
import { GameResult } from './entities/game-result.entity';
import { ScrambledWords } from './scrambled/scrambledwords';
import { GameSetup } from './game-setup/gamesetup';
import { ConfigService } from 'src/config/config.service';

@Module({
  imports: [
    GameSetup,
    ScrambledWords,
    HelperModule,
    LoggerModule,
    CryptographyModule,
    TypeOrmModule.forFeature([
      Game,
      CreateGame,
      GameCategory,
      Trivia,
      GameResult,
    ]),
  ],
  controllers: [GameController],
  providers: [
    GameService,
    GameGateway,
    GameSetup,
    ScrambledWords,
    ConfigService,
  ],
  exports: [GameService],
})
export class GameModule {}
