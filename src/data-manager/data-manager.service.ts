import { Injectable } from '@nestjs/common';
import { IDataManager } from './interface/idatamanager.interface';
import {
  EntityType,
  RepositoryEntityType,
} from 'src/types/repository-entity.type';

@Injectable()
export class DataManagerService implements IDataManager {
  public findOneBy = async (
    repository: RepositoryEntityType,
    condition: unknown,
  ): Promise<EntityType> => {
    return repository.findOneBy(condition);
  };
}
