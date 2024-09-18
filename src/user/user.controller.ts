import {
  Controller,
  Get,
  UseGuards,
  Request,
  InternalServerErrorException,
  Query,
  BadRequestException,
  Param,
  UseInterceptors,
} from '@nestjs/common';
import { UserService } from './user.service';
import { AtGuard } from 'src/auth/guards/at.guard';
import { Roles } from 'src/roles/roles.decorator';
import { UserType } from './enum/user.enum';
import { PaginationDto } from 'src/paginator/dto/paginator.dto';
import { GameService } from 'src/game/game.service';
import { GameStatusDto } from 'src/game/dto/game-status.dto';
import { CacheInterceptor } from '@nestjs/cache-manager';

// @UseInterceptors(CacheInterceptor)
@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly gameService: GameService,
  ) {}

  @Get('profile')
  @Roles('user')
  @UseGuards(AtGuard)
  async getProfile(@Request() req: Request) {
    try {
      const user_id = req['sub'] as string;
      const { PLAYER } = UserType;
      const userParams = {
        user_type: PLAYER,
        user_id,
      };
      const user = await this.userService.getProfile(userParams);
      if (!user) throw new BadRequestException('profile could not be loaded');
      return user;
    } catch (e) {
      throw new InternalServerErrorException();
    }
  }
  @Get('/games/played')
  @Roles('user')
  @UseGuards(AtGuard)
  async getGamesPlayedSummary(
    @Query() paginationDto: PaginationDto,
    @Query() gameStatusDto: GameStatusDto,
    @Request() req: Request,
  ) {
    try {
      const user_id = req['sub'] as string;
      const { PLAYER } = UserType;
      const userParams = {
        user_type: PLAYER,
        user_id,
      };
      return this.userService.getGamesPlayedSummary(
        userParams,
        paginationDto,
        gameStatusDto,
      );
    } catch (e) {
      throw new InternalServerErrorException();
    }
  }
  @Get('leaderboard')
  @Roles('user')
  @UseGuards(AtGuard)
  async fetchLeaderboard(
    @Query() paginationDto: PaginationDto,
    @Request() req: Request,
  ) {
    try {
      const user_id = req['sub'] as string;
      const { PLAYER } = UserType;
      const userParams = {
        user_type: PLAYER,
        user_id,
      };
      return this.userService.fetchLeaderBoard(userParams, paginationDto);
    } catch (e) {
      throw new InternalServerErrorException();
    }
  }
  @Get('/game/details/:game_session_id')
  @Roles('user')
  @UseGuards(AtGuard)
  async fetchGameDetails(
    @Param('game_session_id') game_session_id: string,
    @Request() req: Request,
  ) {
    try {
      const user_id = req['sub'] as string;
      const { data } = await this.gameService.getResults(game_session_id);
      const game_details = await this.userService.fetchGamePlayedBySessionId(
        user_id,
        game_session_id,
      );
      return {
        game_session_id,
        results: data,
        game_details: game_details.pop(),
      };
    } catch (e) {
      throw new InternalServerErrorException();
    }
  }
}
