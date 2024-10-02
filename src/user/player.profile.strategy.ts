import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { UserProfile } from './user.profile';
import { CreateUserDto } from './dto/create-user.dto';
import { UserProfileStrategy } from './interface/user.profile.strategy.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { DataManagerService } from 'src/data-manager/data-manager.service';
import { plainToInstance } from 'class-transformer';
import { CreateGame } from 'src/game/entities/create-game.entity';
import { PaginationDto } from 'src/paginator/dto/paginator.dto';
import { PaginatedResult } from 'src/paginator/dto/type/paginated.result.type';
import { GameOptions } from 'src/game/enum/game.enum';
import { RegisterDto } from 'src/auth/dto/register.dto';
import { GameStatusDto } from 'src/game/dto/game-status.dto';
import { GenderService } from 'src/gender/gender.service';

@Injectable()
export class PlayerProfileStrategy implements UserProfileStrategy {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(CreateGame)
    private readonly createGameRepository: Repository<CreateGame>,
    private readonly dataManager: DataManagerService,
    private readonly genderService: GenderService,
  ) {}
  private gamesPlayedQuery = (
    game_session_id?: string,
    game_status?: string,
  ): string => {
    const isPlayed = (game_status || '').toLowerCase().trim() === 'played';
    const appendWhereClause = isPlayed ? `where played is ${isPlayed}` : '';
    const query = `select count(game_session_id) OVER() AS total_rows, * from (select 
    ((
	select 

	case 
	when count(( 
	case 
	  when ga.player_name is not null then true
	  else false 
	end)) > 0 then true
	else false
	end
	
	
	 as "played" 
	
	from "user" u inner join "game_player" ga
	on u.username = ga.player_name
	where  u.user_id = game.user_id
	and ga.game_pin = game.game_pin

	
	
	)) as "played",

	(select count(*) from game_player where game_pin = game.game_pin ) as "player_count", 
	(select "name" from game where "id" = game_id ) as "game_name",
	(select "level" from game_level where level_value = difficulty_level )  as "difficulty_level",
	(select EXTRACT(MINUTE FROM  (MAX("updatedAt") OVER() - MIN("createdAt") OVER())) AS time_played from game_result
	where game_session_id = game.game_session_id 
	limit 1)+1 as "time_played",
	"createdAt",
	game_session_id,
	"name" 
	from create_game game where user_id = $1 `;
    const updatedQuery = !game_session_id
      ? `${query} order by "createdAt" desc ) as "games_created_relation" ${appendWhereClause}  limit $2 offset $3`
      : `${query} and game_session_id = $2 ) as "games_created_relation" `;
    return updatedQuery;
  };
  public getCreatedGames = async (
    user_id: string,
    game_status,
  ): Promise<CreateGame[]> =>
    await this.dataManager.find<CreateGame>(this.createGameRepository, {
      user_id,
      game_status,
    });
  public getGamesPlayed = async (user_id: string): Promise<CreateGame[]> =>
    this.getCreatedGames(user_id, Not(IsNull()));
  public getGames = async (user_id: string): Promise<CreateGame[]> =>
    this.getCreatedGames(user_id, IsNull());
  public create = async (
    createUserDto: CreateUserDto,
  ): Promise<UserProfile> => {
    const { username, email, firstName, lastName, user_id } = createUserDto;
    const user = UserProfile.builder()
      .setUserId(user_id)
      .setUsername(username)
      .setEmail(email)
      .setFirstName(firstName)
      .setLastName(lastName)
      .build();

    const save = await this.userRepository.save(createUserDto);
    if (!save) throw new BadRequestException('error occured in saving user.. ');
    return user;
  };
  public createPartialUser = async (
    registerDto: RegisterDto,
  ): Promise<UserProfile> => {
    const { username, email, gender, user_id, verification_id } = registerDto;
    const user = await UserProfile.builder()
      .setUserId(user_id)
      .setUsername(username)
      .setGender(gender)
      .setEmail(email)
      .setVerificationId(verification_id)
      .build();

    const save = await this.dataManager.insert(this.userRepository, user);
    if (!save) throw new BadRequestException('error occured in saving user');
    return user;
  };
  public get = async (condition: unknown): Promise<UserProfile> => {
    const user = plainToInstance(
      User,
      await this.dataManager.findOneBy<User>(this.userRepository, condition),
    );

    if (!user) return;
    const { username, email, first_name, last_name, user_id } = user;
    const totalGamesPlayed = (await this.getGamesPlayed(user_id)).length || 0;
    const totalGamesCreated = (await this.getGames(user_id)).length || 0;
    return UserProfile.builder()
      .setUserId(user_id)
      .setUsername(username)
      .setEmail(email)
      .setFirstName(first_name)
      .setLastName(last_name)
      .setTotalGamesPlayed(totalGamesPlayed)
      .setTotalGamesCreated(totalGamesCreated)
      .setTotalBadgesCollected(0)
      .build();
  };
  public fetchGamePlayedBySessionId = async (
    user_id: string,
    game_session_id: string,
  ) =>
    await this.dataManager.executeQuery<string>(
      this.gamesPlayedQuery(game_session_id),
      [user_id, game_session_id],
    );
  public fetchGamesPlayed = async (
    user_id,
    paginationDto: PaginationDto,
    gameStatusDto: GameStatusDto,
  ): Promise<PaginatedResult<any>> => {
    const game_session_id = undefined;
    const { page, limit } = paginationDto;
    const { status } = gameStatusDto;
    if (!page || !limit)
      throw new InternalServerErrorException('pass a page and limit parameter');

    const result = await this.dataManager.executeQuery<string>(
      this.gamesPlayedQuery(game_session_id, status),
      [user_id, limit, (page - 1) * limit],
    );
    const total = result.length > 0 ? result[0]['total_rows'] : 0;
    return {
      data: result,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 0,
    };
  };
  public computePolls = (polls) => {
    const { GAME_POINT, TIME_DEPENDANT } = GameOptions;
    return polls.reduce((acc, poll) => {
      const containsIsCorrectKey = Object.keys(poll).includes('is_correct');
      const { is_correct, time_to_answer } = poll;
      const pollCondition =
        !containsIsCorrectKey || (containsIsCorrectKey && is_correct);
      return pollCondition
        ? acc +
            GAME_POINT +
            Math.round(TIME_DEPENDANT / (!time_to_answer ? 1 : time_to_answer))
        : acc;
    }, 0);
  };
  public fetchLeaderBoard = async (
    user_id: string,
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<any>> => {
    const { page, limit } = paginationDto;
    const query = `select 
   count(polls) OVER() AS total_rows,
   polls,player_name,avatar from game_result where user_id is not null`;
    const results = await this.dataManager.executeQuery<number>(query);
    const map = new Map<string, { point: number; avatar: string }>();
    results.forEach((result) => {
      const { polls, player_name, avatar } = result;
      const transformPlayerName = player_name.trim().toLowerCase();
      const totalPoint = this.computePolls(JSON.parse(polls) || []);

      if (!map.has(transformPlayerName))
        map.set(transformPlayerName, { point: totalPoint, avatar });
      else {
        const { point, avatar } = map.get(transformPlayerName);
        map.set(transformPlayerName, { avatar, point: point + totalPoint });
      }
    });

    const finalResult = [];
    for (const [key, value] of map) {
      const { avatar, point } = value;
      finalResult.push({ player_name: key, point, avatar });
    }

    const recomputedPage = limit * (page - 1);
    const recomputedLimit = limit * (page - 1) + limit;
    const total = finalResult.length || 0;
    return {
      data: finalResult
        .sort((a, b) => (a.point < b.point ? 1 : -1))
        .slice(recomputedPage, recomputedLimit),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 0,
    };
  };
}
