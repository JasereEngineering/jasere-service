import { PaginationDto } from 'src/paginator/dto/paginator.dto';
import { CreateUserDto } from '../dto/create-user.dto';
import { UserProfile } from '../user.profile';
import { PaginatedResult } from 'src/paginator/dto/type/paginated.result.type';
import { RegisterDto } from 'src/auth/dto/register.dto';
import { GameStatusDto } from 'src/game/dto/game-status.dto';

export interface UserProfileStrategy {
  create(profileDto: CreateUserDto): Promise<UserProfile>;
  createPartialUser(registerDto: RegisterDto): Promise<UserProfile>;
  get(condition: unknown): Promise<UserProfile>;
  fetchGamesPlayed(
    user_id: string,
    paginationDto: PaginationDto,
    gameStatusDto: GameStatusDto,
  ): Promise<PaginatedResult<any>>;
  fetchLeaderBoard(
    user_id: string,
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<any>>;
  fetchGamePlayedBySessionId(
    user_id: string,
    game_session_id: string,
  ): Promise<any>;
}
