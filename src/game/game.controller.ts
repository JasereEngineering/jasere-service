import {
  Body,
  Controller,
  Post,
  UseGuards,
  Request,
  Get,
  Param,
  Put,
} from '@nestjs/common';
import { AtGuard } from 'src/auth/guards/at.guard';
import { Roles } from 'src/roles/roles.decorator';
import { GameService } from './game.service';
import { CreateGameDto } from './dto/create-game.dto';
import { LoggerService } from 'src/logger/logger.service';
import { CryptographyService } from 'src/cryptography/cryptography.service';
import { ChooseGameCategoryDto } from './dto/choose-game-category.dto';
import { GameCategory } from './entities/game-category.entity';
import { StartGameDto } from './dto/start-game.dto';

@Controller('game')
export class GameController {
  constructor(
    private readonly gameService: GameService,
    private readonly loggerService: LoggerService,
    private readonly cryptographyService: CryptographyService,
  ) {}

  @Post('create')
  @Roles('user')
  @UseGuards(AtGuard)
  async create(@Body() createGameDto: CreateGameDto, @Request() req: Request) {
    try {
      const user_id = req['sub'];
      const { game_id, name } = createGameDto;
      createGameDto['user_id'] = user_id;
      createGameDto['game_session_id'] =
        await this.cryptographyService.hashUsingShaMethod(
          `${game_id}-${name}-${user_id}`,
        );
      return await this.gameService.createGame(createGameDto);
    } catch (e) {
      this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
      throw e;
    }
  }
  @Get('categories/:game_id')
  @Roles('user')
  async getGameCategoryBySessionId(
    @Param('game_id') game_id: number,
    @Request() req: Request,
  ): Promise<GameCategory[] | void> {
    try {
      return await this.gameService.getGameCategoriesBySession(game_id);
    } catch (e) {
      this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
      throw e;
    }
  }
  @Put('category/:game_session_id')
  @Roles('user')
  @UseGuards(AtGuard)
  async chooseGameCategory(
    @Param('game_session_id') game_session_id: string,
    @Body() chooseGameCategoryDto: ChooseGameCategoryDto,
    @Request() req: Request,
  ) {
    try {
      return await this.gameService.chooseGameCatgory(
        chooseGameCategoryDto,
        game_session_id,
      );
    } catch (e) {
      this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
      throw e;
    }
  }
  // @Post('start')
  // @Roles('user')
  // //@UseGuards(AtGuard)
  // async startGame(@Body() startGameDto: StartGameDto) {
  //   try {
  //     return await this.gameService.startGame(startGameDto);
  //   } catch (e) {
  //     //console.log(e);
  //     //this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
  //     throw e;
  //   }
  // }
  @Get('all')
  @Roles('user')
  async getAllGames(@Request() req: Request) {
    try {
      return await this.gameService.getAllGames();
    } catch (e) {
      this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
      throw e;
    }
  }
  @Get('result/:game_session_id')
  @Roles('user')
  async getResults(
    @Request() req: Request,
    @Param('game_session_id') game_session_id: string,
  ) {
    try {
      return await this.gameService.getResults(game_session_id);
    } catch (e) {
      this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
      throw e;
    }
  }
  @Get('levels')
  @Roles('user')
  @UseGuards(AtGuard)
  async getLevels() {
    try {
      return await this.gameService.getLevels();
    } catch (e) {
      //this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
      throw e;
    }
  }
}
