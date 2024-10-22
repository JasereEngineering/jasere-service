import { InjectRepository } from '@nestjs/typeorm';
import { CreateGame } from '../entities/create-game.entity';
import { Game } from '../game';
import { IsNull, Not, Repository } from 'typeorm';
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
import { GameResult } from '../entities/game-result.entity';
import { PollResultDto } from '../dto/poll-result.dto';
import { LemonGameType } from 'src/types/game-brand.type';
import { Result } from '../types/gameresult.type';
import { GameOptions } from '../enum/game.enum';
import { GameEvent } from '../entities/game-event.entity';

@Injectable()
export class Lemon extends Game {
  constructor(
    helperService: HelperService,
    private readonly gamePlayerService: GamePlayerManagerService,
    @InjectRepository(GameResult)
    private readonly gameResultRepository: Repository<GameResult>,
    @InjectRepository(CreateGame) createGameRepository: Repository<CreateGame>,
    @InjectRepository(GameLevel) gameLevelRepository: Repository<GameLevel>,
    @InjectRepository(GameEntity) gameRepository: Repository<GameEntity>,
    @InjectRepository(GameEvent)
    private readonly gameEventRepository: Repository<GameEvent>,
  ) {
    super(
      helperService,
      createGameRepository,
      gameLevelRepository,
      gameRepository,
    );
  }
  private generateLemonNumber = async (player: Player): Promise<number> => {
    const { game_pin } = player;
    const fetchPlayer = await this.gamePlayerService.getPlayer(player);
    if (!fetchPlayer) return -1;

    const { lemon_number } = fetchPlayer;
    if (lemon_number) return lemon_number;

    const players = await this.gamePlayerService.get({ game_pin });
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
    event?: string,
    selected_lemon_number?: number,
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

    const { lemon_number_turn, lemons_to_be_displayed, is_valid_lemon } =
      await this.fetchLemonPlayerNumbers(
        game_pin,
        event,
        selected_lemon_number,
      );

    const validate_lemon =
      event === 'start' ? true : lemon_number !== lemon_number_turn;

    return {
      name,
      difficulty_level_id: modified_difficulty_level,
      difficulty_level: level,
      game_name,
      game_session_id,
      lemon_number,
      is_valid_lemon: is_valid_lemon && validate_lemon,
      lemon_number_next_turn: event && lemon_number_turn,
      lemons_to_be_displayed,
      result:
        event !== 'join' ? await this.retrieveResult(game_session_id) : null,
    };
  };
  private createDeceptiveLemons = (lemons): number[] => {
    const lemonsLength = lemons.length || 1;
    const deceptiveLemonsCount =
      lemonsLength === 1 ? 10 : Math.pow(lemonsLength, 3);
    const updatedLemons = Array.from(
      { length: deceptiveLemonsCount },
      (_, i) => i + 1,
    );
    for (const lemon of lemons) {
      const updatedLemonIndex = updatedLemons.indexOf(lemon);
      if (updatedLemonIndex > -1) {
        updatedLemons.splice(updatedLemonIndex, 1);
      }
    }
    return updatedLemons;
  };
  public fetchLemonPlayerNumbers = async (
    game_pin: string,
    event: string,
    selected_lemon_number?: number,
  ): Promise<{
    lemon_number_turn: number;
    lemons_to_be_displayed: number[];
    is_valid_lemon: boolean;
  }> => {
    const players = await this.gamePlayerService.get({
      game_pin,
      lemon_number: null,
    });
    const playersLength = players.length || 0;
    if (!playersLength) return; // we will need to handle this edge case for instances where the player wasn't found
    const randomIndex = Math.floor(Math.random() * playersLength);
    const { lemon_number } = players[randomIndex];
    const lemonNumberToSend =
      event === 'start' ? lemon_number : selected_lemon_number;

    const mutatedPlayers = players.map(({ lemon_number }) => lemon_number);
    const deceptiveLemonPlayers = this.createDeceptiveLemons(mutatedPlayers);

    return {
      is_valid_lemon: mutatedPlayers.indexOf(lemonNumberToSend) > -1,
      lemon_number_turn: lemonNumberToSend,
      lemons_to_be_displayed: this.helperService.shuffleArray(
        mutatedPlayers.concat(deceptiveLemonPlayers).slice(0, 9),
      ),
    };
  };
  public createGame = async (
    createGameDto: CreateGameDto,
  ): Promise<CreateGameResponse> => {
    const { name } = createGameDto;
    const { LEMON_TIMER } = GameOptions;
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
      time: LEMON_TIMER,
    });
    if (!createGame)
      throw new BadRequestException(`error in setting up ${name}`);

    return {
      message: `${name} has been created succesfully. `,
      data: createGame,
    };
  };
  public pollResult = async (
    pollResultDto: PollResultDto<LemonGameType>,
  ): Promise<GameResult> => {
    const { player_name, game_session_id, info, event } = pollResultDto;
    const game = await this.createGameRepository.findOneBy({ game_session_id });
    const { selected_lemon_number } = info;
    const game_data = await this.loadGameData(
      game,
      player_name,
      event,
      selected_lemon_number,
    );
    const { is_valid_lemon } = game_data;
    const updatedInfo = { ...info, player_name, is_correct: is_valid_lemon };
    const { game_pin } = game;
    const result = await this.gameResultRepository.findOneBy({
      player_name,
      game_session_id,
    });
    const { avatar } = (await this.gamePlayerService.getPlayer({
      game_pin,
      player_name,
    })) || { avatar: null };

    if (!result) {
      const poll = {
        ...pollResultDto,
        avatar,
        polls: JSON.stringify([updatedInfo]),
      };
      const save = await this.gameResultRepository.save(poll);
      if (!save) return;
      return game_data;
    }
    const { polls } = result;
    const parsedPolls = JSON.parse(polls) || [];
    parsedPolls.push(updatedInfo);

    const save = await this.gameResultRepository.save({
      ...result,
      polls: JSON.stringify(parsedPolls || ''),
    });
    if (!save) return;

    await this.cacheGameData(game_pin, game_data);
    return game_data;
  };
  public retrieveResult = async (game_session_id: string): Promise<Result> => {
    const results = await this.gameResultRepository.find({
      where: { game_session_id },
    });
    const pollMap = new Map<string, { point: number; avatar: string }>();
    const result: { player_name: string; point: number; avatar: string }[] = [];

    const { GAME_POINT, TIME_DEPENDANT } = GameOptions;
    if (!results) return;
    results.forEach(({ player_name, avatar, polls }) => {
      const transformPlayerName =
        player_name && player_name.toLowerCase().trim();
      if (!transformPlayerName) return;

      const parsedPolls = JSON.parse(polls) || [];
      pollMap.set(transformPlayerName, {
        avatar,
        point: parsedPolls.reduce((acc, value) => {
          const { is_correct, time_to_answer } = value;
          return is_correct
            ? acc +
                GAME_POINT +
                Math.round(
                  TIME_DEPENDANT / (!time_to_answer ? 1 : time_to_answer),
                )
            : acc;
        }, 0),
      });
    });

    for (const [key, value] of pollMap) {
      const { avatar, point } = value;
      result.push({ player_name: key, point, avatar });
    }

    return {
      game_session_id,
      data: result.sort((a, b) => (a.point < b.point ? 1 : -1)),
    };
  };
  public fetchPlayers = async ({
    game_pin,
  }): Promise<
    { player_name: string; lemon_number: number; avatar: string }[]
  > => {
    if (!game_pin) return;
    const players = await this.gamePlayerService.get({
      game_pin,
      lemon_number: Not(IsNull()),
    });

    const newPlayers = players.map(({ player_name, lemon_number, avatar }) => {
      return {
        player_name,
        lemon_number,
        avatar,
      };
    });
    return newPlayers;
  };
  public cacheGameData = (
    game_pin: string,
    game_data: { players: any },
  ): void => {
    const gameDataPayload = {
      game_pin,
      game_data: JSON.stringify(game_data),
    };
    this.gameEventRepository.save(gameDataPayload);
  };
}
