import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UserProfileFactory } from './user.profile.factory';
import { UserProfile } from './user.profile';
import { DataManagerService } from 'src/data-manager/data-manager.service';
import { PaginationDto } from 'src/paginator/dto/paginator.dto';
import { PaginatedResult } from 'src/paginator/dto/type/paginated.result.type';
import { RegisterDto } from 'src/auth/dto/register.dto';
import { GameStatusDto } from 'src/game/dto/game-status.dto';
import { CompleteResetPasswordDto } from 'src/auth/dto/complete-reset-password.dto';
import { CryptographyService } from 'src/cryptography/cryptography.service';
import { ResetPassword } from 'src/notification/entities/reset-password.entity';

@Injectable()
export class UserService {
  constructor(
    private readonly userProfileFactory: UserProfileFactory,
    private readonly dataManagerService: DataManagerService,
    private readonly dataSource: DataSource,
    private readonly cryptographyService: CryptographyService,
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}

  create = async (
    createUserDto: CreateUserDto,
    userType: string,
  ): Promise<UserProfile> =>
    this.userProfileFactory.create(createUserDto, userType);

  createPartialUser = async (
    registerDto: RegisterDto,
    userType: string,
  ): Promise<UserProfile> => {
    return this.userProfileFactory.createPartialUser(registerDto, userType);
  };
  getUserRecord = async (condition: unknown) =>
    this.dataManagerService.findOneBy<User>(this.userRepository, condition);
  getProfile = async <
    T extends {
      user_type: string;
      user_id?: string;
      username?: string;
    },
  >(
    userParams: T,
  ): Promise<UserProfile> => this.userProfileFactory.get(userParams);
  getGamesPlayedSummary = async (
    userParams,
    paginationDto: PaginationDto,
    gameStatusDto: GameStatusDto,
  ) =>
    this.userProfileFactory.fetchGamesPlayed(
      userParams,
      paginationDto,
      gameStatusDto,
    );
  authenticateWithUsername = async (username: string): Promise<User> => {
    const user = await this.dataManagerService.findOneBy<User>(
      this.userRepository,
      {
        username,
      },
    );
    if (user) return user;
    return await this.dataManagerService.findOneBy<User>(this.userRepository, {
      email: username,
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

  public completePasswordReset = async (
    completePasswordResetDto: CompleteResetPasswordDto,
    reset_id: string,
  ): Promise<boolean> => {
    const { email, password } = completePasswordResetDto;
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const hashedPassword = await this.cryptographyService.hashPassword(
        password,
      );
      await this.dataSource.transaction(async (manager) => {
        manager.update(User, { email }, { password: hashedPassword });
        manager.update(ResetPassword, { reset_id }, { completed: true });
      });

      return true;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      return;
    } finally {
      await queryRunner.release();
    }
  };
}
