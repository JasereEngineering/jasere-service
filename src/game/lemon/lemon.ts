import { InjectRepository } from '@nestjs/typeorm';
import { CreateGame } from '../entities/create-game.entity';
import { Game } from '../game';
import { Repository } from 'typeorm';
import { HelperService } from 'src/helper/helper.service';
import { GameLevel } from '../entities/game-level.entity';
import { Game as GameEntity } from '../entities/game.entity';
import { GamePlayerManagerService } from 'src/game-player-manager/game-player-manager.service';
import { Player } from 'src/types/player.type';
import { CreateGameDto } from '../dto/create-game.dto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { CreateGameResponse } from '../types/gameresponse.type';

@Injectable()
export class Lemon extends Game {
  constructor(
    helperService: HelperService,
    private readonly gamePlayerService: GamePlayerManagerService,
    @InjectRepository(CreateGame) createGameRepository: Repository<CreateGame>,
    @InjectRepository(GameLevel) gameLevelRepository: Repository<GameLevel>,
    @InjectRepository(GameEntity) gameRepository: Repository<GameEntity>,
  ) {
    super(
      helperService,
      createGameRepository,
      gameLevelRepository,
      gameRepository,
    );
  }
  private generateLemonNumber = async (player: Player): Promise<number> => {
    // get the llist of players in the db
    // increment the count by 1 of the list of players.
    // assign the lemon_number to that player by updating the db..
    // return the updated count

    const { game_pin } = player;
    const fetchPlayer = await this.gamePlayerService.getPlayer(player);
    if (!fetchPlayer) return -1;

    const players = await this.gamePlayerService.get(game_pin);
    const lemonNumber = players.length || -1;
    const updatePlayer = await this.gamePlayerService.update(
      fetchPlayer,
      lemonNumber,
    );
    if (!updatePlayer) return -1;
    return lemonNumber || -1;
  };
  public loadGameData = async (
    createdGame: CreateGame,
    player_name?: string,
  ): Promise<string | any> => {
    const { name, difficulty_level, game_id, game_session_id, game_pin } =
      createdGame;
    const modified_difficulty_level = difficulty_level || 1;
    const game_level = await this.getLevelById(modified_difficulty_level);
    const system_game = await this.getGame(game_id);
    const game_name = system_game.name || '';
    const { level } = game_level;

    const lemon_number = await this.generateLemonNumber({
      game_pin,
      player_name,
    });
    if (lemon_number < 0) return;

    return {
      name,
      difficulty_level_id: modified_difficulty_level,
      difficulty_level: level,
      game_name,
      game_session_id,
      lemon_number,
    };
  };

  public async createGame(
    createGameDto: CreateGameDto,
  ): Promise<CreateGameResponse> {
    const { name } = createGameDto;
    const isGameCreated = await this.isGameAlreadyCreated(
      createGameDto,
      this.createGameRepository,
    );
    const isActiveGameExist = await this.isGameToCreateActive(
      createGameDto,
      this.createGameRepository,
    );
    if (isGameCreated)
      throw new BadRequestException(
        `cannot create game with the same name for the same game. `,
      );
    if (isActiveGameExist)
      throw new ConflictException(`this game session already exists. `);

    const game_pin = this.generateGamePin();
    const createGame = await this.createGameRepository.save({
      ...createGameDto,
      game_pin,
    });
    if (!createGame)
      throw new BadRequestException(`error in setting up ${name}`);

    return {
      message: `${name} has been created succesfully. `,
      data: createGame,
    };
  }
}
