import { CreateGame } from 'src/game/entities/create-game.entity';
import { User } from 'src/user/entities/user.entity';
import { Repository } from 'typeorm';

export type RepositoryEntityType = Repository<CreateGame> | Repository<User>;
export type EntityType = CreateGame | User;
