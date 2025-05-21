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
import { TriviaManager } from './trivia/trivia-manager';
import { GameLevel } from './entities/game-level.entity';
import { Lemon } from './lemon/lemon';
import { DataManagerModule } from 'src/data-manager/data-manager.module';
import { CacheModule } from 'src/cache/cache.module';
import { GameEvent } from './entities/game-event.entity';
import { GameSessionLoggerModule } from 'src/game-session-logger/game-session-logger.module';
import { GameCategoryRepository } from './repository/game-category.repository';
import { CorrectGame } from './correct/correct-game';
import { CreateGameRepository } from './repository/create-game.repository';
import { CorrectTriviaManager } from './trivia/correct-trivia-manager';
import { CorrectTriviaRepository } from './repository/correct-trivia.repository';
import { CorrectTrivia } from './entities/correct-trivia.entity';
import { AbstractGameWizardService } from './core';
import { GameWizardService } from './game-wizard.service';
import { AbstractScrambledWordsWizardService } from './scrambled/core/abstract-scrambledwords-wizard.service';
import { ScrambledWordsWizard } from './scrambled/scrambledwords-wizard';

@Module({
  imports: [
    HelperModule,
    LoggerModule,
    CryptographyModule,
    DataManagerModule,
    CacheModule,
    GameSessionLoggerModule,
    TypeOrmModule.forFeature([
      Game,
      CreateGame,
      GameCategory,
      Trivia,
      CorrectTrivia,
      GameResult,
      GamePlayer,
      GameLevel,
      GameEvent,
    ]),
  ],
  controllers: [GameController],
  providers: [
    {
      provide: AbstractGameWizardService,
      useClass: GameWizardService,
    },
    {
      provide: AbstractScrambledWordsWizardService,
      useClass: ScrambledWordsWizard,
    },
    GameService,
    GameGateway,
    ScrambledWords,
    CorrectGame,
    Lemon,
    ConfigService,
    GameManager,
    GameResolver,
    CategoryManager,
    GamePlayerManagerService,
    TriviaManager,
    CorrectTriviaManager,
    GameCategoryRepository,
    CreateGameRepository,
    CorrectTriviaRepository,
  ],
  exports: [GameService],
})
export class GameModule {}
