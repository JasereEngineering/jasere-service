import { Injectable } from '@nestjs/common';
import { RedisCacheStrategy } from './redis-cache.strategy';
import { CacheStrategy } from './interface/cache.strategy.interface';

@Injectable()
export class CacheFactory {
  constructor(private readonly redisCacheStrategy: RedisCacheStrategy) {}

  public createCacheBuilder = (type: string): CacheStrategy => {
    const resolvedCacheStrategy = {
      redis: this.redisCacheStrategy,
    };
    return resolvedCacheStrategy[type];
  };
}
