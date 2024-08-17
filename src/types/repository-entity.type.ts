import { CreateGame } from 'src/game/entities/create-game.entity';
import { Repository } from 'typeorm';

export type RepositoryEntityType = Repository<CreateGame>;
export type EntityType = CreateGame;
