import { CreateGame } from 'src/game/entities/create-game.entity';
import { NotificationLog } from 'src/notification/entities/notification-log.entity';
import { User } from 'src/user/entities/user.entity';
import { Repository } from 'typeorm';

export type RepositoryEntityType =
  | Repository<CreateGame>
  | Repository<User>
  | Repository<NotificationLog>;
export type EntityType = CreateGame | User;
