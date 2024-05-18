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
  ): Promise<any> {
    // const { clientId } = client.handshake.query;
    const { game_pin, event } = data;
    if (!game_pin) {
      this.disconnectClient(client);
      client.emit('join', {
        statusCode: `01`,
        statusMessage: `game pin cannot be empty`,
      });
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
      client.emit('join', {
        statusCode: `01`,
        statusMessage: `unable to locate game with this pin.`,
      });
    }

    const { category_id, game_id, name } = createdGame;
    const trivias = await this.gameService.getTrivia(category_id);
    const game = await this.gameService.getGameByGameId(game_id);

    let tempTrivia = [];

    for (const trivia of trivias) {
      const { question, answer, hint } = trivia;
      const triviaPayload = {
        question,
        answer,
        hint,
      };
      tempTrivia = [...tempTrivia, triviaPayload];
    }

    const stringifiedTrivia = JSON.stringify(tempTrivia);

    client.emit('join', {
      statusCode: `00`,
      statusMessage: `success`,
      game_name: name,
      trivia: stringifiedTrivia,
      game: game.name || '',
    });
    //return { event:'join', data: { statusCode: `00`, statusMessage: `success` } };
  }
  @SubscribeMessage('poll')
  async pollResults(
    @ConnectedSocket() client: Socket,
    @MessageBody() pollResultDto: any,
  ): Promise<any> {
    const pollResult = await this.gameService.pollResult(pollResultDto);
    if (!pollResult) {
      client.emit('poll', {
        statusCode: `01`,
        statusMessage: `error in polling result....`,
      });
    }

    client.emit('poll', {
      statusCode: `00`,
      statusMessage: `success in polling result.. `,
    });
  }
  private async disconnectClient(client: Socket) {
    client.disconnect();
  }
}
