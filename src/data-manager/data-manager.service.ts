import { Injectable } from '@nestjs/common';
import { IDataManager } from './interface/idatamanager.interface';
import {
  EntityType,
  RepositoryEntityType,
} from 'src/types/repository-entity.type';
import { InsertResult } from 'typeorm';

@Injectable()
export class DataManagerService implements IDataManager {
  public findOneBy = async (
    repository: RepositoryEntityType,
    condition: unknown,
  ): Promise<EntityType> => {
    return repository.findOneBy(condition);
  };
  public insert = async <T>(
    repository: RepositoryEntityType,
    dto: T,
  ): Promise<InsertResult> => {
    return repository.insert(dto);
  };
}
