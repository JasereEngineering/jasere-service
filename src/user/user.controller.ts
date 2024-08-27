import {
  Controller,
  Get,
  UseGuards,
  Request,
  InternalServerErrorException,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { UserService } from './user.service';
import { AtGuard } from 'src/auth/guards/at.guard';
import { Roles } from 'src/roles/roles.decorator';
import { UserType } from './enum/user.enum';
import { PaginationDto } from 'src/paginator/dto/paginator.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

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
    @Request() req: Request,
  ) {
    try {
      const user_id = req['sub'] as string;
      const { PLAYER } = UserType;
      const userParams = {
        user_type: PLAYER,
        user_id,
      };
      return this.userService.getGamesPlayedSummary(userParams, paginationDto);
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
}
