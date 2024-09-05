import { Injectable } from '@nestjs/common';
import { UserProfile } from './user.profile';
import { CreateUserDto } from './dto/create-user.dto';
import { PlayerProfileStrategy } from './player.profile.strategy';
import { UserProfileStrategy } from './interface/user.profile.strategy.interface';
import { PaginationDto } from 'src/paginator/dto/paginator.dto';
import { PaginatedResult } from 'src/paginator/dto/type/paginated.result.type';
import { UserType } from './enum/user.enum';
import { RegisterDto } from 'src/auth/dto/register.dto';
import { GameStatusDto } from 'src/game/dto/game-status.dto';

@Injectable()
export class UserProfileFactory {
  private userStrategy: UserProfileStrategy;
  constructor(private readonly playerProfile: PlayerProfileStrategy) {}

  setUserProfileStrategy(userType: string) {
    const playerStrategies = {
      player: this.playerProfile,
    };
    this.userStrategy = playerStrategies[userType] || null;
    return this.userStrategy;
  }
  create(profileDto: CreateUserDto, userType: string): Promise<UserProfile> {
    this.setUserProfileStrategy(userType);
    return this.userStrategy.create(profileDto);
  }
  createPartialUser(
    registerDto: RegisterDto,
    userType: string,
  ): Promise<UserProfile> {
    this.setUserProfileStrategy(userType);
    return this.userStrategy.createPartialUser(registerDto);
  }
  get<
    T extends {
      user_type: string;
      user_id?: string;
      username?: string;
      email?: string;
    },
  >(userParams: T) {
    const { user_type, user_id, username, email } = userParams;

    let condition;
    if (username) condition = { username };
    else if (email) condition = { email };
    else condition = { user_id };
    this.setUserProfileStrategy(user_type);
    return this.userStrategy.get(condition);
  }
  fetchGamesPlayed = async (
    userParams,
    paginationDto: PaginationDto,
    gameStatusDto: GameStatusDto,
  ): Promise<PaginatedResult<any>> => {
    const { user_type, user_id } = userParams;
    this.setUserProfileStrategy(user_type);
    return this.userStrategy.fetchGamesPlayed(
      user_id,
      paginationDto,
      gameStatusDto,
    );
  };
  fetchLeaderBoard = async (
    userParams,
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<any>> => {
    const { user_type, user_id } = userParams;
    this.setUserProfileStrategy(user_type);
    return this.userStrategy.fetchLeaderBoard(user_id, paginationDto);
  };
  public fetchGamePlayedBySessionId = async (
    user_id: string,
    game_session_id: string,
  ) => {
    const { PLAYER } = UserType;
    this.setUserProfileStrategy(PLAYER);
    return this.userStrategy.fetchGamePlayedBySessionId(
      user_id,
      game_session_id,
    );
  };
}
