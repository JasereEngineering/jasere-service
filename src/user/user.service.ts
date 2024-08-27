import { BadGatewayException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { plainToInstance } from 'class-transformer';
import { UserProfileFactory } from './user.profile.factory';
import { UserProfile } from './user.profile';
import { DataManagerService } from 'src/data-manager/data-manager.service';
import { PaginationDto } from 'src/paginator/dto/paginator.dto';
import { PaginatedResult } from 'src/paginator/dto/type/paginated.result.type';

@Injectable()
export class UserService {
  constructor(
    private readonly userProfileFactory: UserProfileFactory,
    private readonly dataManagerService: DataManagerService,
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}

  create = async (
    createUserDto: CreateUserDto,
    userType: string,
  ): Promise<UserProfile> =>
    this.userProfileFactory.create(createUserDto, userType);
  getProfile = async <
    T extends {
      user_type: string;
      user_id?: string;
      username?: string;
    },
  >(
    userParams: T,
  ): Promise<UserProfile> => this.userProfileFactory.get(userParams);
  getGamesPlayedSummary = async (userParams, paginationDto: PaginationDto) =>
    this.userProfileFactory.fetchGamesPlayed(userParams, paginationDto);
  authenticateWithUsername = async (username: string): Promise<User> => {
    return await this.dataManagerService.findOneBy(this.userRepository, {
      username,
    });
  };
  fetchLeaderBoard = async (
    userParams: { user_type: string; user_id: string },
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<any>> =>
    this.userProfileFactory.fetchLeaderBoard(userParams, paginationDto);

  public fetchGamePlayedBySessionId = async (
    user_id: string,
    game_session_id: string,
  ) =>
    this.userProfileFactory.fetchGamePlayedBySessionId(
      user_id,
      game_session_id,
    );
}
