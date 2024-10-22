import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { JoinGameDto } from './dto/join-game.dto';
import { Server, Socket } from 'socket.io';
import { GameManager } from './game-manager/gamemanager';
import { GamePlayerManagerService } from 'src/game-player-manager/game-player-manager.service';
import { PollResultDto } from './dto/poll-result.dto';
import { GameBrand } from 'src/types/game-brand.type';
import { GameStatus } from './enum/game.enum';
import { GamePlayer } from 'src/game-player-manager/entities/game-player.entity';
import { GameSessionLogDto } from 'src/game-session-logger/dto/game-session-log.dto';
import { GameSessionLoggerService } from 'src/game-session-logger/game-session-logger.service';
import { HelperService } from 'src/helper/helper.service';

@WebSocketGateway({ namespace: 'game', cors: true })
export class GameGateway implements OnGatewayDisconnect, OnGatewayConnection {
  private room: string;
  @WebSocketServer() server: Server;

  constructor(
    private readonly gameManager: GameManager,
    private readonly gamePlayer: GamePlayerManagerService,
    private readonly gameSessionLoggerService: GameSessionLoggerService,
    private readonly helperService: HelperService,
  ) {}
  public handleDisconnect = (client: Socket): void => {
    console.log(`client is disconnected. ${client.id}`);
  };
  async handleConnection(@ConnectedSocket() client: Socket) {
    console.log(`client is connected. ${client.id}`);
    client.emit('reconnected');
  }
  public joinRoom = (room: string, client: Socket): void =>
    this.server.in(client.id).socketsJoin(room);
  public leaveRoom = (room: string, client: Socket): void =>
    this.server.in(client.id).socketsLeave(room);
  public isClientInRoom = async (
    clientId: string,
    roomName: string,
  ): Promise<boolean> => {
    const connectedSockets = await this.server.in(roomName).fetchSockets();
    const connectedSocket = connectedSockets.filter(
      (socket) => socket.id === clientId,
    );
    return connectedSocket.length > 0;
  };
  public constructGameSessionLogPayload = (
    gameSessionLogData,
  ): GameSessionLogDto => {
    const { game_pin, event, player_name, payload, response } =
      gameSessionLogData;
    return {
      game_pin,
      player_name,
      event,
      payload,
      response,
    };
  };
  async reConnectClientToGameRoom(
    @ConnectedSocket() client: Socket,
    game_pin: string,
    player_name: string,
  ): Promise<void> {
    const { id } = client;
    const isClientExist = await this.isClientInRoom(id, game_pin);
    if (isClientExist) return;
    this.joinRoom(game_pin, client);
    // update the cache with the new client id
    await this.gamePlayer.reconnectClientToGame({
      game_pin,
      client_id: id,
      player_name,
    });
  }

  @SubscribeMessage('join')
  async joinGame(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: JoinGameDto,
  ): Promise<any> {
    const { id } = client;
    const { game_pin, player_name, avatar, user_id } = payload;
    const event = 'join';
    if (!game_pin) {
      return client.emit('join', {
        statusCode: `01`,
        statusMessage: `game pin cannot be empty`,
      });
    }
    const createdGame = await this.gameManager.findGame({ game_pin });
    if (!createdGame) {
      return client.emit(event, {
        statusCode: `01`,
        statusMessage: `incorrect game pin provided. `,
      });
    }
    const { game_status } = createdGame;
    const { STARTED, WAITING } = GameStatus;
    if (game_status && game_status > WAITING) {
      return client.emit(event, {
        statusCode: `01`,
        statusMessage: `you cannot join an already active game.. `,
      });
    }
    this.room = game_pin;
    const player = {
      player_name,
      client_id: id,
      game_pin,
      avatar,
    };
    const add = await this.gamePlayer.add(
      player as GamePlayer,
      createdGame,
      user_id,
    );
    if (!add)
      return client.emit(event, {
        statusCode: `01`,
        statusMessage: `an error occured while adding game player. `,
      });

    this.joinRoom(game_pin, client);
    const players = await this.gamePlayer.get({ game_pin });
    const game_data = await this.gameManager.loadGameData(
      createdGame,
      player_name,
    );

    // save to the game session logs here. for every that is called here it checks the game session logs

    const response = {
      statusCode: `00`,
      statusMessage: `success`,
      player_name,
      players,
      game_data,
    };
    const gameSessionLogData = this.constructGameSessionLogPayload({
      event,
      payload,
      response,
      player_name,
      game_pin,
    });
    await this.gameSessionLoggerService.logGameSession(gameSessionLogData);
    return this.server.to(game_pin).emit(event, response);
  }
  @SubscribeMessage('poll-answer')
  async pollResults(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: PollResultDto<GameBrand>,
  ): Promise<any> {
    const event = 'poll-answer';
    const { game_session_id, player_name } = payload;
    const game = await this.gameManager.findGame({ game_session_id });
    const { game_id, game_pin } = game;
    const gameStrategy = await this.gameManager.setGameStrategy(game_id);
    const poll = gameStrategy.pollResult({ ...payload, game_id });
    await this.reConnectClientToGameRoom(client, game_pin, player_name);
    if (poll) {
      const response = {
        statusCode: `00`,
        statusMessage: `success`,
      };
      const gameSessionLogData = this.constructGameSessionLogPayload({
        event,
        payload,
        response,
        player_name,
        game_pin,
      });
      await this.gameSessionLoggerService.logGameSession(gameSessionLogData);
      return client.emit('poll-answer', response);
    }
    return client.emit('poll-answer', {
      statusCode: `01`,
      statusMessage: `error in polling result...`,
    });
  }
  @SubscribeMessage('poll-room')
  async pollResultsForRoomBroadcast(
    @ConnectedSocket() client: Socket,
    @MessageBody() pollResultDto: PollResultDto<GameBrand>,
  ) {
    const event = 'poll-room';
    const { game_session_id, player_name } = pollResultDto;
    const payload = pollResultDto;
    const game = await this.gameManager.findGame({ game_session_id });
    const { game_id, game_pin } = game;
    await this.reConnectClientToGameRoom(client, game_pin, player_name);
    const game_data = await (
      await this.gameManager.setGameStrategy(game_id)
    ).pollResult({
      ...pollResultDto,
      game_id,
      event,
    });

    const response = {
      statusCode: `00`,
      statusMessage: `success`,
      game_data,
    };
    const gameSessionLogData = this.constructGameSessionLogPayload({
      event,
      payload,
      response,
      player_name,
      game_pin,
    });
    await this.gameSessionLoggerService.logGameSession(gameSessionLogData);
    return this.server.to(game_pin).emit(event, response);
  }
  @SubscribeMessage('start')
  async startGame(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: JoinGameDto,
  ) {
    const event = 'start';
    const { game_pin, avatar, game_data, proceed, player_name } = payload;
    const { trivia, time } = game_data || { trivia: null, time: null };
    const game = await this.gameManager.findGame({ game_pin });
    await this.reConnectClientToGameRoom(client, game_pin, player_name);
    if (!game)
      return client.emit(event, {
        statusCode: `01`,
        statusMessage: `it appears this game pin is incorrect. `,
      });

    if (!proceed) {
      const start = await this.gameManager.startGame(game);
      if (Object.keys(start).length <= 0)
        return client.emit(event, {
          statusCode: `01`,
          statusMessage: `encountered an error while starting game...`,
        });
    }

    const loadedGameData = await this.gameManager.loadGameData(
      game,
      null,
      event,
    );
    if (!loadedGameData) {
      return this.server.to(game_pin).emit(event, {
        statusCode: `01`,
        statusMessage: `not able to load game data. `,
        avatar,
        game_data: {
          ...loadedGameData,
          trivia,
          time,
        },
      });
    }

    const response = {
      statusCode: `00`,
      statusMessage: `success`,
      avatar,
      game_data: {
        ...loadedGameData,
        trivia,
        time,
      },
    };
    const computedEvent = proceed ? 'poll-room' : event;
    const gameSessionLogData = this.constructGameSessionLogPayload({
      event: computedEvent,
      payload,
      response,
      player_name,
      game_pin,
    });

    if (proceed) {
      const tempGameSessionLogData = {
        ...gameSessionLogData,
        event: 'poll-room',
      };
      await this.gameSessionLoggerService.logGameSession(
        tempGameSessionLogData,
      );
    }
    await this.gameSessionLoggerService.logGameSession(gameSessionLogData);
    return this.server.to(game_pin).emit(event, response); // this will notify all the clients in the room and the client can start the game
  }
  @SubscribeMessage('leaderboard')
  async fetchUpdatedLeaderBoard(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { game_pin: string; game_session_id: string; player_name: string },
  ) {
    const { game_pin, game_session_id, player_name } = data;
    const results = await this.gameManager.retrieveResult(game_session_id);
    await this.reConnectClientToGameRoom(client, game_pin, player_name);
    if (!results)
      return client.emit('leaderboard', {
        statusCode: `01`,
        statusMessage: `unable to load game results. `,
      });
    return this.server.to(game_pin).emit('leaderboard', {
      statusCode: `00`,
      statusMessage: `success`,
      game_data: {
        results,
      },
    });
  }

  @SubscribeMessage('broadcast-lemons')
  async broadcastLemonsToPlayers(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { game_session_id?: string; game_pin: string; player_name: string },
  ) {
    const { game_session_id, game_pin, player_name } = data;
    const game = await this.gameManager.findGame({ game_session_id });
    const { game_id } = game;
    const players = await (
      await this.gameManager.setGameStrategy(game_id)
    ).fetchPlayers({ game_id, game_session_id, game_pin });
    await this.reConnectClientToGameRoom(client, game_pin, player_name);
    this.server.to(game_pin).emit('broadcast_lemons', {
      statusCode: `00`,
      statusMessage: `success`,
      game_data: {
        players,
      },
    });
  }
  @SubscribeMessage('exit')
  async exitGameSession(@MessageBody() data: { game_pin: string }) {
    const { game_pin } = data;
    this.server.to(game_pin).emit('exit', {
      statusCode: `00`,
      statusMessage: `success`,
    });
    this.server.in(game_pin).disconnectSockets(true);
  }
  @SubscribeMessage('heartbeat')
  async gamingHeartBeat(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: any,
  ) {
    const { game_pin, player_name } = payload;
    // return this.server.to(game_pin).emit('fish',{
    //   statusCode: `00`,
    //   statusMessage: `success`,
    // })
    const { id } = client;

    const clientInRoom = await this.isClientInRoom(id, game_pin);
    if (!clientInRoom)
      await this.reConnectClientToGameRoom(client, game_pin, player_name);

    // const playerGameData = await this.gamePlayer.fetchPlayerGameData(
    //   game_pin,
    //   player_name,
    // );
    // if (!playerGameData) return;
    // const { client_id } = playerGameData;
    // if (client_id !== id) return;
    // const latestGameData = await this.gameManager.fetchLatestGameData(game_pin);
    // if (!latestGameData || latestGameData.length === 0) return;
    // const { lemon_number } = playerGameData;
    // const game_data = latestGameData[0];
    // const { lemon_number_next_turn } = game_data;

    // if (lemon_number_next_turn !== lemon_number) return;

    // check the ucrrent time vs the last createdTime in the game logs
    // if it exceeds the lemon seconds time, then that's when we should send the most updated data
    // but this time stating that the is_valid_lemon is false because there was no feedback from
    // the previous lemon

    const latestLemonPollEvent =
      await this.gameSessionLoggerService.fetchLatestGameEvent(
        game_pin,
        'poll-room',
      );

    if (!latestLemonPollEvent) return;
    const { createdAt } = latestLemonPollEvent;
    const computeTimeDifference =
      this.helperService.computeTimeDifference(createdAt);
    if (computeTimeDifference <= 8) return;

    const { event, response } = latestLemonPollEvent;
    const { game_data } = response;
    if (!game_data) return;

    const isValidLemon = game_data['is_valid_lemon'] || false;
    if (isValidLemon) {
      game_data['lemon_number'] = game_data['lemon_number_next_turn'];
      game_data['lemon_number_next_turn'] = null;
    }
    game_data['is_valid_lemon'] = false;
    return this.server.to(game_pin).emit(event, response);
  }
  @SubscribeMessage('reconnected')
  async handleReconnectedClient(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { game_pin: string; player_name: string },
  ) {
    const { game_pin, player_name } = payload;
    if (!game_pin || !player_name) return;
    // console.log(
    //   `sending the reconnection for disconnected client - ${JSON.stringify(
    //     payload,
    //   )}`,
    // );
    await this.reConnectClientToGameRoom(client, game_pin, player_name);
    const latestGameData =
      await this.gameSessionLoggerService.fetchLatestGameData(
        game_pin,
        player_name,
      );

    if (!latestGameData) return;

    /* we also need to check if the game has started, 
    if it has, and the last event is a join, then send a start event to the client with the latest 
    "start" response payload  
    */

    // check if the game has started...

    const started = await this.gameManager.hasGameStarted(game_pin);
    const { event, response } = latestGameData;
    if (started && (event === 'join' || event === 'broadcast_lemons')) {
      const latestGameStartEvent =
        await this.gameSessionLoggerService.fetchLatestGameEvent(
          game_pin,
          'start',
        );

      if (!latestGameStartEvent) return;
      const { event, response } = latestGameStartEvent;
      return client.emit(event, response);
    }
    return client.emit(event, response);
  }
}
