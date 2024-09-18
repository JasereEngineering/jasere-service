import { Inject, Injectable } from '@nestjs/common';
import { CacheStrategy } from './interface/cache.strategy.interface';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';

@Injectable()
export class RedisCacheStrategy implements CacheStrategy {
  //   constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}
  public write = async (key: any, value: any): Promise<void> => {
    console.log(`write to cache`);
  };
  public get = async (key: any): Promise<string> => {
    console.log(`get data from cache. `);
    return '';
  };
}
