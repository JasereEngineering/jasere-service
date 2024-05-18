import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsResponse,
} from '@nestjs/websockets';
import { JoinGameDto } from './dto/join-game.dto';
import { Server, Socket } from 'socket.io';
import { GameService } from './game.service';
import { JoinGame } from 'src/types/join-game.type';

@WebSocketGateway({ namespace: 'game', cors: true })
export class GameGateway {
  constructor(private readonly gameService: GameService) {}

  @WebSocketServer() server: Server;
  @SubscribeMessage('join')
  async joinGame(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: JoinGameDto,
  ): Promise<WsResponse<JoinGame>> {
    // const { clientId } = client.handshake.query;
    const { game_pin, event } = data;
    if (!game_pin) {
      this.disconnectClient(client);
      return {
        event,
        data: { statusCode: `01`, statusMessage: `game pin cannot be empty` },
      };
    }
    // if (!clientId) {
    //   this.disconnectClient(client);
    //   return {
    //     event,
    //     data: { statusCode: `01`, statusMessage: `client id cannot be empty` },
    //   };
    // }
    const createdGame = await this.gameService.findGameByPin(data);
    if (!createdGame) {
      this.disconnectClient(client);
      return {
        event,
        data: {
          statusCode: `01`,
          statusMessage: `unable to locate game with this pin.`,
        },
      };
    }
    client.emit('join', { text: 'Hello, client!', receivedData: data });
    //return { event:'join', data: { statusCode: `00`, statusMessage: `success` } };
  }
  @SubscribeMessage('poll')
  async pollResults(
    @MessageBody() pollResultDto: any,
  ): Promise<WsResponse<unknown>> {
    const pollResult = await this.gameService.pollResult(pollResultDto);
    if (!pollResult)
      return {
        event: `poll`,
        data: { statusCode: '01', statusMessage: `error in polling result.. ` },
      };
    return {
      event: `poll`,
      data: { statusCode: '00', statusMessage: `success in polling result.. ` },
    };
  }
  private async disconnectClient(client: Socket) {
    client.disconnect();
  }
}
