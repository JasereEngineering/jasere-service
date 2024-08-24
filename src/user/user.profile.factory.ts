import { Injectable } from '@nestjs/common';
import { UserProfile } from './user.profile';
import { CreateUserDto } from './dto/create-user.dto';
import { PlayerProfileStrategy } from './player.profile.strategy';
import { UserProfileStrategy } from './interface/user.profile.strategy.interface';
import { PaginationDto } from 'src/paginator/dto/paginator.dto';
import { PaginatedResult } from 'src/paginator/dto/type/paginated.result.type';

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
  ): Promise<PaginatedResult<any>> => {
    const { user_type, user_id } = userParams;
    this.setUserProfileStrategy(user_type);
    return this.userStrategy.fetchGamesPlayed(user_id, paginationDto);
  };
  fetchLeaderBoard = async (
    userParams,
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<any>> => {
    const { user_type, user_id } = userParams;
    this.setUserProfileStrategy(user_type);
    return this.userStrategy.fetchLeaderBoard(user_id, paginationDto);
  };
}
