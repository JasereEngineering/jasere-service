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

@WebSocketGateway({ namespace: 'game', cors: true })
export class GameGateway implements OnGatewayDisconnect, OnGatewayConnection {
  private room: string;
  @WebSocketServer() server: Server;

  constructor(
    private readonly gameManager: GameManager,
    private readonly gamePlayer: GamePlayerManagerService,
  ) {}
  handleDisconnect(client: Socket) {
    console.log(`client is disconnected. ${client.id}`);
    //this.clients.delete( client.id );
    //this.leaveRoom(this.room, client);
  }
  handleConnection(client: any, ...args: any[]) {
    console.log(`client is connected. ${client.id}`);
  }
  joinRoom(room: string, client: Socket) {
    client.join(room);
  }
  leaveRoom(room: string, client: Socket) {
    client.leave(room);
  }
  async getClientsInRoom(room: string) {
    const clients = await this.server.to(room).fetchSockets();
    return clients;
  }

  @SubscribeMessage('join')
  async joinGame(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: JoinGameDto,
  ): Promise<any> {
    const { id } = client;
    const { game_pin, player_name, event, avatar } = data;
    if (!game_pin) {
      return client.emit('join', {
        statusCode: `01`,
        statusMessage: `game pin cannot be empty`,
      });
    }
    const createdGame = await this.gameManager.findGame({ game_pin });
    if (!createdGame) {
      return client.emit('join', {
        statusCode: `01`,
        statusMessage: `incorrect game pin provided. `,
      });
    }
    this.room = game_pin;
    const player = {
      player_name,
      client_id: id,
      game_pin,
      avatar,
    };
    const add = await this.gamePlayer.add(player);
    if (!add)
      return client.emit(event, {
        statusCode: `01`,
        statusMessage: `an error occured while adding game player. `,
      });

    this.joinRoom(`${game_pin}`, client);
    const players = await this.gamePlayer.get(game_pin);
    const { name, difficulty_level, category_id, game_id, game_session_id } =
      createdGame;
    const modified_difficulty_level = difficulty_level || 1;
    const game_level = await this.gameManager.getLevelById(
      modified_difficulty_level,
    );
    const category = await this.gameManager.getCategoryById(
      category_id,
      game_id,
    );
    const system_game = await this.gameManager.getGame(game_id);
    const game_name = system_game.name || '';
    const { level } = game_level;
    const { category_name } = category;

    this.server.to(game_pin).emit('join', {
      statusCode: `00`,
      statusMessage: `success`,
      player_name,
      players,
      game_data: {
        name,
        difficulty_level_id: modified_difficulty_level,
        difficulty_level: level,
        category_name,
        game_name,
        game_session_id,
      },
    });
  }
  @SubscribeMessage('poll-answer')
  async pollResults(
    @ConnectedSocket() client: Socket,
    @MessageBody() pollResultDto: any,
  ): Promise<any> {
    const { game_session_id } = pollResultDto;
    const game = await this.gameManager.findGame({ game_session_id });
    const { game_id } = game;
    const gameStrategy = await this.gameManager.setGameStrategy(game_id);
    const poll = gameStrategy.pollResult({ ...pollResultDto, game_id });
    if (poll)
      return client.emit('poll-answer', {
        statusCode: `00`,
        statusMessage: `success`,
      });
    return client.emit('poll-answer', {
      statusCode: `01`,
      statusMessage: `error in polling result...`,
    });
  }
  @SubscribeMessage('start')
  async startGame(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: JoinGameDto,
  ) {
    const { game_pin, game_data, avatar } = data;
    const game = await this.gameManager.findGame({ game_pin });
    if (!game)
      return client.emit('start', {
        statusCode: `01`,
        statusMessage: `it appears this game pin is incorrect. `,
      });

    const { difficulty_level, name, game_session_id, game_id, category_id } =
      game;
    const modified_difficulty_level = difficulty_level || 1;
    const game_level = await this.gameManager.getLevelById(difficulty_level);
    const { level } = game_level;
    const category = await this.gameManager.getCategoryById(
      category_id,
      game_id,
    );
    const system_game = await this.gameManager.getGame(game_id);
    const game_name = system_game.name || '';
    const { category_name } = category;

    this.server.to(game_pin).emit('start', {
      statusCode: `00`,
      statusMessage: `success`,
      avatar,
      game_data: {
        trivia: game_data,
        difficulty_level: level,
        difficulty_level_id: modified_difficulty_level,
        name,
        game_session_id,
        category_name,
        game_name,
      },
    }); // this will notify all the clients in the room and the client can start the game
  }
  @SubscribeMessage('leaderboard')
  async fetchUpdatedLeaderBoard(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { game_pin: string; game_session_id: string },
  ) {
    const { game_pin, game_session_id } = data;
    const results = await this.gameManager.retrieveResult(game_session_id);
    if (!results)
      return client.emit('leaderboard', {
        statusCode: `01`,
        statusMessage: `unable to load game results. `,
      });
    this.server.to(game_pin).emit('leaderboard', {
      statusCode: `00`,
      statusMessage: `success`,
      game_data: {
        results,
      },
    });
  }
}
