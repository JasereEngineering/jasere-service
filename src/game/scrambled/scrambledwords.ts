import { Repository } from 'typeorm';
import { GameService } from '../game.service';
//import { Game } from "../entities/game.entity";
import { InjectRepository } from '@nestjs/typeorm';
import { Game } from '../game';
import { IGameSetup } from '../interfaces/igamesetup';

export class ScrambledWords extends Game implements IGameSetup {
  // @InjectRepository(Game) private gameRepository: Repository<Game>,
  // @InjectRepository(CreateGame)
  // private createGameRepository: Repository<CreateGame>,
  // @InjectRepository(GameCategory)
  // private gameCategoryRepository: Repository<GameCategory>,
  // @InjectRepository(Trivia) private triviaRepository: Repository<Trivia>,
  // @InjectRepository(GameResult)
  // private gameResultRepository: Repository<GameResult>,
  // private readonly helperService: HelperService,

  constructor() {
    super();
  }
  public startGame() {
    console.log('playing scrambled words');

    // try {
    //     const { game_session_id } = startGameDto;
    //     const game = await this.getCreatedGameBySessionId(game_session_id);
    //     if (!game) {
    //       throw new BadRequestException(`this game session id is invalid. `);
    //     }

    //     const { id, category_id, game_pin, game_id } = game;
    //     const trivia = await this.triviaRepository.find({
    //       where: {
    //         category_id,
    //         isActive: true,
    //       },
    //     });
    //     const triviaLength = trivia.length || 0;
    //     if (!triviaLength)
    //       throw new BadRequestException(
    //         `we were not able to pull trivia questions. `,
    //       );

    //     const limit = this.limit;
    //     let tempTrivia = [];
    //     const set = new Set();

    //     while (tempTrivia.length < limit) {
    //       const rand =
    //         this.helperService.generateRandomNumberFromArrayLength(triviaLength);
    //       if (!set.has(rand)) {
    //         const questionTrivia = trivia[rand];
    //         const { question, answer, hint } = questionTrivia;
    //         const triviaPayload = {
    //           question,
    //           answer,
    //           hint,
    //         };

    //         tempTrivia = [...tempTrivia, triviaPayload];
    //         set.add(rand);
    //       }
    //     }
    //     const stringifiedTrivia = JSON.stringify(tempTrivia);
    //     const gameDataToBeUpdated = {
    //       game_pin: !game_pin ? this.generateGamePin() : game_pin,
    //       trivia: stringifiedTrivia,
    //       isActive: true,
    //     };

    //     // we would need to update the game data for it to be updated.

    //     this.helperService.assignObject(game, gameDataToBeUpdated);
    //     const updateCreatedGame = await this.createGameRepository.update(
    //       { id, game_session_id, game_id },
    //       game,
    //     );
    //     if (!updateCreatedGame)
    //       throw new InternalServerErrorException(
    //         `oops! hit a snag while starting game. `,
    //       );
    //     return game;
    //   } catch (e) {
    //     throw e;
    //   }
  }
  public setupGame() {}
  public deactivateGame() {}
}
