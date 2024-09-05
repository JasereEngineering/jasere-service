import {
  EntityType,
  RepositoryEntityType,
} from 'src/types/repository-entity.type';
import { InsertResult } from 'typeorm';

export interface IDataManager {
  findOneBy(
    repository: RepositoryEntityType,
    condition: unknown,
  ): Promise<EntityType>;
  insert<T>(repository: RepositoryEntityType, dto: T): Promise<InsertResult>;
  update(repository: RepositoryEntityType, dto, condition): Promise<any>;
}
