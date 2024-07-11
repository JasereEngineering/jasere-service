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
import { ConfigService } from 'src/config/config.service';
import { GameManager } from './game-manager/gamemanager';
import { GameResolver } from './game-resolver/gameresolver';
import { CategoryManager } from './game-manager/categorymanager';
import { GamePlayerManagerService } from 'src/game-player-manager/game-player-manager.service';
import { GamePlayer } from 'src/game-player-manager/entities/game-player.entity';
import { HelperService } from 'src/helper/helper.service';
import { TriviaManager } from './trivia/trivia-manager';

@Module({
  imports: [
    //ScrambledWords,
    HelperModule,
    LoggerModule,
    CryptographyModule,
    TypeOrmModule.forFeature([
      Game,
      CreateGame,
      GameCategory,
      Trivia,
      GameResult,
      GamePlayer,
    ]),
  ],
  controllers: [GameController],
  providers: [
    GameService,
    GameGateway,
    ScrambledWords,
    ConfigService,
    GameManager,
    GameResolver,
    CategoryManager,
    GamePlayerManagerService,
    TriviaManager,
  ],
  exports: [GameService],
})
export class GameModule {}
