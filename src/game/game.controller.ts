import { Body, Controller, Post, UseGuards, Request } from '@nestjs/common';
import { AtGuard } from 'src/auth/guards/at.guard';
import { Roles } from 'src/roles/roles.decorator';
import { GameService } from './game.service';
import { CreateGameDto } from './dto/create-game.dto';
import { LoggerService } from 'src/logger/logger.service';

@Controller('game')
export class GameController {
  constructor(
    private readonly gameService: GameService,
    private readonly loggerService: LoggerService,
  ) {}

  @Post('create')
  @Roles('user')
  @UseGuards(AtGuard)
  async create(@Body() createGameDto: CreateGameDto, @Request() req: Request) {
    try {
      createGameDto['user_id'] = req['sub'];
      return await this.gameService.setupGame(createGameDto);
    } catch (e) {
      this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
      throw e;
    }
  }
}
