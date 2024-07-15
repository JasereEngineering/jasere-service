import {
  Body,
  Controller,
  Post,
  UseGuards,
  Request,
  Get,
  Param,
  Put,
  Patch,
} from '@nestjs/common';
import { AtGuard } from 'src/auth/guards/at.guard';
import { Roles } from 'src/roles/roles.decorator';
import { GameService } from './game.service';
import { CreateGameDto } from './dto/create-game.dto';
import { LoggerService } from 'src/logger/logger.service';
import { CryptographyService } from 'src/cryptography/cryptography.service';
import { ChooseGameCategoryDto } from './dto/choose-game-category.dto';
import { GameCategory } from './entities/game-category.entity';
import { CreateGameCategoryDto } from './dto/create-game-category.dto';
import { ScrambledTriviaDto } from './dto/scrambled-trivia.dto';
import { CompleteCategoryDto } from './dto/complete-category.dto';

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
      const game_session_id = await this.cryptographyService.hashUsingShaMethod(
        `${game_id}-${name}-${user_id}`,
      );
      const updatedCreateGameDto = {
        ...createGameDto,
        user_id,
        game_session_id,
      };
      return await this.gameService.createGame(updatedCreateGameDto);
    } catch (e) {
      //this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
      throw e;
    }
  }
  @Get('categories/:game_id')
  @Roles('user')
  async getGameCategoryBySessionId(
    @Param() params: { game_id: number; type: string },
    @Request() req: Request,
  ): Promise<GameCategory[] | void> {
    try {
      return await this.gameService.getGameCategories(params);
    } catch (e) {
      //this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
      throw e;
    }
  }
  @Get('categories/:game_id/:type')
  @Roles('user')
  async getCustomGameCategory(
    @Param() params: { game_id: number; type: string },
    @Request() req: Request,
  ): Promise<GameCategory[] | void> {
    try {
      return await this.gameService.getGameCategories(params);
    } catch (e) {
      //this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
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
  @Get('all')
  @Roles('user')
  async getAllGames(@Request() req: Request) {
    try {
      return await this.gameService.getAllGames();
    } catch (e) {
      //this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
      throw e;
    }
  }
  @Get('result/:game_session_id/:game_id')
  @Roles('user')
  async getResults(
    @Request() req: Request,
    @Param() params: { game_session_id: string; game_id: number },
  ) {
    try {
      const { game_session_id, game_id } = params;
      return await this.gameService.getResults(game_session_id, game_id);
    } catch (e) {
      //this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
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
  @Post('category/create')
  @Roles('user')
  @UseGuards(AtGuard)
  async createCustomCategory(
    @Body() createGameCategory: CreateGameCategoryDto,
    @Request() req: Request,
  ) {
    try {
      const user_id = req['sub'];
      const { category_name, game_id } = createGameCategory;
      const category_id = await this.cryptographyService.hashUsingShaMethod(
        `${category_name}-${game_id}-${user_id}`,
      );
      const updatedCreateGameCategoryDto = {
        ...createGameCategory,
        user_id,
        category_id,
        type: 'custom',
      };
      return await this.gameService.createCustomCategory(
        updatedCreateGameCategoryDto,
      );
    } catch (e) {
      //this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
      throw e;
    }
  }
  @Post('category/create/scrambled')
  @Roles('user')
  @UseGuards(AtGuard)
  async createScrambledTrivias(
    @Body() scrambledTriviasDto: ScrambledTriviaDto,
    @Request() req: Request,
  ) {
    try {
      const user_id = req['sub'];
      const updatedScrambledTriviasDto = { ...scrambledTriviasDto, user_id };
      return await this.gameService.createScrambledTrivias(
        updatedScrambledTriviasDto,
      );
    } catch (e) {
      //this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
      throw e;
    }
  }

  @Patch('category/create/complete/:category_id')
  @Roles('user')
  @UseGuards(AtGuard)
  async completeCustomCategorySetup(
    @Param('category_id') category_id: string,
    @Body() completeCustomCategorySetup: CompleteCategoryDto,
  ) {
    try {
      return await this.gameService.completeCategorySetup(
        category_id,
        completeCustomCategorySetup,
      );
    } catch (e) {
      //this.loggerService.logActivity(req, e.getResponse(), e.getStatus());
      throw e;
    }
  }
}
