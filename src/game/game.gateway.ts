import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsResponse,
} from '@nestjs/websockets';
import { JoinGameDto } from './dto/join-game.dto';
import { Server, Socket } from 'socket.io';
import { GameService } from './game.service';
import { JoinGame } from 'src/types/join-game.type';
import { GameManager } from './game-manager/gamemanager';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateGame } from './entities/create-game.entity';
import { Repository } from 'typeorm';
import { GamePlayerManagerService } from 'src/game-player-manager/game-player-manager.service';

@WebSocketGateway({ namespace: 'game', cors: true })
export class GameGateway implements OnGatewayConnection {
  private room: string;
  @WebSocketServer() server: Server;

  constructor(
    private readonly gameService: GameService,
    private readonly gameManager: GameManager,
    @InjectRepository(CreateGame)
    private createGameRepository: Repository<CreateGame>,
    private readonly gamePlayer: GamePlayerManagerService,
  ) {}

  handleConnection(client: Socket, ...args: any[]) {
    //const {id} = client;
    // console.log( `client is connected. ${client.id}` );
    // this.clients.set( id,client );
  }
  handleDisconnect(client: Socket) {
    console.log(`client is disconnected. ${client.id}`);
    //this.clients.delete( client.id );
    this.leaveRoom(this.room, client);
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
    const createdGame = await this.gameManager.findGameByPin(
      game_pin,
      this.createGameRepository,
    );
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

    this.joinRoom(`room-${game_pin}`, client);

    client.emit('join', {
      statusCode: `00`,
      statusMessage: `success`,
      player_name,
    });
  }
  @SubscribeMessage('poll')
  async pollResults(
    @ConnectedSocket() client: Socket,
    @MessageBody() pollResultDto: any,
  ): Promise<any> {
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
    //await this.gameManager.setGameStrategy(game_id);
    //const gameData = await this.gameManager.loadGameData();
    const { game_pin } = data;
    console.log(client.id);
    const readyPlayers = this.getClientsInRoom(game_pin);

    // we will write all the players into a data store such taht we are able to keep the client id
    //and the player name and the game pin
  }
}
