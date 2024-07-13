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
import { InjectRepository } from '@nestjs/typeorm';
import { CreateGame } from './entities/create-game.entity';
import { Repository } from 'typeorm';
import { GamePlayerManagerService } from 'src/game-player-manager/game-player-manager.service';

@WebSocketGateway({ namespace: 'game', cors: true })
export class GameGateway implements OnGatewayDisconnect, OnGatewayConnection {
  private room: string;
  @WebSocketServer() server: Server;

  constructor(
    private readonly gameManager: GameManager,
    @InjectRepository(CreateGame)
    private createGameRepository: Repository<CreateGame>,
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
    const { game_pin, player_name, event } = data;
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
        statusMessage: `an error occurred in loading the created game. We are giving this a look. `,
      });
    }
    this.room = game_pin;
    const player = {
      player_name,
      client_id: id,
      game_pin,
    };
    const add = await this.gamePlayer.add(player);
    if (!add)
      return client.emit(event, {
        statusCode: `01`,
        statusMessage: `an error occured while adding game player. `,
      });

    this.joinRoom(`${game_pin}`, client);

    client.emit('join', {
      statusCode: `00`,
      statusMessage: `success`,
      player_name,
    });
  }
  @SubscribeMessage('poll-answer')
  async pollResults(
    @ConnectedSocket() client: Socket,
    @MessageBody() pollResultDto: any,
  ): Promise<any> {
    const { game_id, game_session_id } = pollResultDto;
    const game = await this.gameManager.findGame({ game_session_id });
    const gameStrategy = await this.gameManager.setGameStrategy(game_id);
    const poll = gameStrategy.pollResult(pollResultDto);
    if (poll)
      return client.emit('poll-answer', {
        statusCode: `00`,
        statusMessage: `success`,
      });
    return client.emit('poll-answer', {
      statusCode: `01`,
      statusMessage: `error in polling result...`,
    });

    //we have to poll result for each session that happens within the game.
    // after every client sends in the result, we will need to submit that data to the db
    //
    // const pollResult = await this.gameService.pollResult(pollResultDto);
    // if (!pollResult) {
    //   client.emit('poll', {
    //     statusCode: `01`,
    //     statusMessage: `error in polling result....`,
    //   });
    // }
    // client.emit('poll', {
    //   statusCode: `00`,
    //   statusMessage: `success in polling result.. `,
    // });
  }
  @SubscribeMessage('start')
  async startGame(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: JoinGameDto,
  ) {
    const { game_pin, event } = data;
    this.server.to(game_pin).emit(event, {
      statusCode: `00`,
      statusMessage: `success`,
    }); // this will notify all the clients in the room and the client can start the game
  }
}
