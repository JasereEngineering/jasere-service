import { Injectable } from '@nestjs/common';
import { IDataManager } from './interface/idatamanager.interface';
import {
  EntityType,
  RepositoryEntityType,
} from 'src/types/repository-entity.type';
import { DataSource, InsertResult } from 'typeorm';

@Injectable()
export class DataManagerService implements IDataManager {
  constructor(private readonly dataSource: DataSource) {}
  public findOneBy = async <T>(
    repository: RepositoryEntityType,
    condition: unknown,
  ): Promise<T> => {
    return repository.findOneBy(condition) as T;
  };
  public insert = async <T>(
    repository: RepositoryEntityType,
    dto: T,
  ): Promise<InsertResult> => {
    return repository.insert(dto);
  };
  public find = async <T>(
    repository: RepositoryEntityType,
    condition: unknown,
  ): Promise<any> => {
    return repository.find({ where: condition });
  };
  public update = async (
    repository: RepositoryEntityType,
    dto,
    id,
  ): Promise<any> => {
    return repository.update(id, dto);
  };
  public executeQuery = async <T>(
    query: string,
    params?: T[],
  ): Promise<any> => {
    return await this.dataSource.query(query, params);
  };
}
