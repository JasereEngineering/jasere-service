import {
  EntityType,
  RepositoryEntityType,
} from 'src/types/repository-entity.type';
import { Repository } from 'typeorm';

export interface IDataManager {
  findOneBy(
    repository: RepositoryEntityType,
    condition: any,
  ): Promise<EntityType>;
}
