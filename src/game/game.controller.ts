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
  UseInterceptors,
  ParseIntPipe,
} from '@nestjs/common';
import { AtGuard } from 'src/auth/guards/at.guard';
import { Roles } from 'src/roles/roles.decorator';
import { GameService } from './game.service';
import { CreateGameDto } from './dto/create-game.dto';
import { CryptographyService } from 'src/cryptography/cryptography.service';
import { ChooseGameCategoryDto } from './dto/choose-game-category.dto';
import { GameCategory } from './entities/game-category.entity';
import { CreateGameCategoryDto } from './dto/create-game-category.dto';
import { ScrambledTriviaDto } from './dto/scrambled-trivia.dto';
import { CompleteCategoryDto } from './dto/complete-category.dto';
import { HelperService } from 'src/helper/helper.service';
import { CacheInterceptor } from '@nestjs/cache-manager';
import { CreateGameSetupDto } from './dto/create-game-setup.dto';
import { AbstractGameWizardService } from './core';

// @UseInterceptors(CacheInterceptor)
@Controller('game')
export class GameController {
  constructor(
    private readonly gameService: GameService,
    private readonly gameWizardService: AbstractGameWizardService,
    private readonly cryptographyService: CryptographyService,
    private readonly helperService: HelperService,
  ) {}

  @Post('create')
  @Roles('user')
  @UseGuards(AtGuard)
  async create(@Body() createGameDto: CreateGameDto, @Request() req: Request) {
    try {
      const user_id = req['sub'];
      const { game_id, name } = createGameDto;
      const timestamp = this.helperService.fetchTimeStamp();
      const game_session_id = await this.cryptographyService.hashUsingShaMethod(
        `${game_id}-${name}-${user_id}-${timestamp}`,
      );
      const updatedCreateGameDto = {
        ...createGameDto,
        user_id,
        game_session_id,
      };
      return await this.gameService.createGame(updatedCreateGameDto);
    } catch (e) {
      throw e;
    }
  }
  @Get('categories/:game_id')
  @Roles('user')
  async getGameCategoryBySessionId(
    @Param() params: { game_id: number; type: string },
  ): Promise<GameCategory[] | void> {
    try {
      return await this.gameService.getGameCategories(params);
    } catch (e) {
      throw e;
    }
  }
  @Get('categories/:game_id/:type')
  @Roles('user')
  async getCustomGameCategory(
    @Param() params: { game_id: number; type: string },
  ): Promise<GameCategory[] | void> {
    try {
      return await this.gameService.getGameCategories(params);
    } catch (e) {
      throw e;
    }
  }
  @Put('category/:game_session_id')
  @Roles('user')
  //@UseGuards(AtGuard)
  async chooseGameCategory(
    @Param('game_session_id') game_session_id: string,
    @Body() chooseGameCategoryDto: ChooseGameCategoryDto,
  ) {
    try {
      return await this.gameService.chooseGameCatgory(
        chooseGameCategoryDto,
        game_session_id,
      );
    } catch (e) {
      throw e;
    }
  }
  @Get('all')
  @Roles('user')
  async getAllGames() {
    try {
      return await this.gameService.getAllGames();
    } catch (e) {
      throw e;
    }
  }
  @Get('result/:game_session_id')
  @Roles('user')
  async getResults(
    @Request() req: Request,
    @Param() params: { game_session_id: string },
  ) {
    try {
      const { game_session_id } = params;
      return await this.gameService.getResults(game_session_id);
    } catch (e) {
      throw e;
    }
  }
  @Get('levels')
  @Roles('user')
  //@UseGuards(AtGuard)
  async getLevels() {
    try {
      return await this.gameService.getLevels();
    } catch (e) {
      throw e;
    }
  }
  @Post('category/create')
  @Roles('user')
  //@UseGuards(AtGuard)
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
      throw e;
    }
  }
  @Post('category/create/scrambled')
  @Roles('user')
  //@UseGuards(AtGuard)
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
      throw e;
    }
  }
  @Patch('category/create/complete/:category_id')
  @Roles('user')
  //@UseGuards(AtGuard)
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
      throw e;
    }
  }
  @Get('validate/:game_pin')
  @Roles('user')
  async gameValidation(@Param('game_pin') game_pin: string) {
    return await this.gameService.validateGame(game_pin);
  }
  @Get('trivia/:category_id/:difficulty_level')
  async fetchTriviaByCategoryId(
    @Param('category_id') category_id: string,
    @Param('difficulty_level', ParseIntPipe) difficulty_level: number,
  ) {
    const trivia = JSON.parse(
      await this.gameService.loadTriviaByCategoryId(
        category_id,
        difficulty_level,
      ),
    );
    return {
      trivia,
      time: trivia.reduce((acc, value) => {
        const { time } = value;
        return acc + time;
      }, 0),
    };
  }

  @Post('create/setup')
  @Roles('user')
  @UseGuards(AtGuard)
  async setupGameCreation(
    @Body() createGameSetupDto: CreateGameSetupDto,
    @Request() req: Request,
  ) {
    try {
      const user_id = req['sub'];
      const { game_id, name } = createGameSetupDto;
      const timestamp = this.helperService.fetchTimeStamp();
      const game_session_id = await this.cryptographyService.hashUsingShaMethod(
        `${game_id}-${name}-${user_id}-${timestamp}`,
      );
      const updatedCreateGameDto = {
        ...createGameSetupDto,
        user_id,
        game_session_id,
      };
      return await this.gameWizardService.setupGameCreation(
        updatedCreateGameDto,
      );
    } catch (e) {
      throw e;
    }
  }

  @Get('setup/categories/:game_session_id')
  @Roles('user')
  @UseGuards(AtGuard)
  async getGameSetupCategoriesSessionId(
    @Param() params: { game_session_id: string },
    @Request() req: Request,
  ): Promise<GameCategory[] | void> {
    try {
      const user_id = req['sub'] || '';
      const { game_session_id } = params;
      const setupCategories =
        await this.gameWizardService.fetchGameSetupCategories(
          game_session_id,
          user_id,
        );
      return setupCategories;
    } catch (e) {
      throw e;
    }
  }
}
