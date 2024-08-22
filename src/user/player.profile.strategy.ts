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

@Injectable()
export class PlayerProfileStrategy implements UserProfileStrategy {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(CreateGame)
    private readonly createGameRepository: Repository<CreateGame>,
    private readonly dataManager: DataManagerService,
  ) {}

  getCreatedGames = async (
    user_id: string,
    game_status,
  ): Promise<CreateGame[]> =>
    await this.dataManager.find<CreateGame>(this.createGameRepository, {
      user_id,
      game_status,
    });
  getGamesPlayed = async (user_id: string): Promise<CreateGame[]> =>
    this.getCreatedGames(user_id, Not(IsNull()));
  getGames = async (user_id: string): Promise<CreateGame[]> =>
    this.getCreatedGames(user_id, IsNull());
  async create(createUserDto: CreateUserDto): Promise<UserProfile> {
    const { username, email, firstName, lastName, user_id, password } =
      createUserDto;
    const user = UserProfile.builder()
      .setUserId(user_id)
      .setUsername(username)
      .setPassword(password)
      .setEmail(email)
      .setFirstName(firstName)
      .setLastName(lastName)
      .build();

    const save = await this.dataManager.insert(this.userRepository, user);
    if (!save) throw new BadRequestException('error occured in saving user.. ');
    return user;
  }
  async get(condition: unknown) {
    const user = plainToInstance(
      User,
      await this.dataManager.findOneBy<User>(this.userRepository, condition),
    );

    if (!user) throw new BadRequestException('profile could not be loaded...');
    const { username, email, firstName, lastName, user_id, password } = user;
    const totalGamesPlayed = (await this.getGamesPlayed(user_id)).length || 0;
    const totalGamesCreated = (await this.getGames(user_id)).length || 0;
    return UserProfile.builder()
      .setUsername(username)
      .setEmail(email)
      .setFirstName(firstName)
      .setLastName(lastName)
      .setTotalGamesPlayed(totalGamesPlayed)
      .setTotalGamesCreated(totalGamesCreated)
      .setTotalBadgesCollected(0)
      .build();
  }
  fetchGamesPlayed = async (
    user_id,
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<any>> => {
    const { page, limit } = paginationDto;
    if (!page || !limit)
      throw new InternalServerErrorException('pass a page and limit parameter');
    const query = `select count(game_session_id) OVER() AS total_rows, 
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
	(select EXTRACT(MINUTE FROM  (MAX("createdAt") OVER() - MIN("createdAt") OVER())) AS time_played from game_result
	where game_session_id = game.game_session_id 
	limit 1) as "time_played",
	"createdAt",
	game_session_id,
	"name" 
	from create_game game where user_id = $1 order by "createdAt" desc
    limit $2 offset $3 `;
    const result = await this.dataManager.executeQuery(query, [
      user_id,
      limit,
      (page - 1) * limit,
    ]);
    const total = result.length > 0 ? result[0]['total_rows'] : 0;
    return {
      data: result,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 0,
    };
  };
}
