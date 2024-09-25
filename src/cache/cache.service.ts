import { Injectable } from '@nestjs/common';
import { CacheStrategy } from './interface/cache.strategy.interface';
import { RedisCacheStrategy } from './redis-cache.strategy';
import { ConfigService } from 'src/config/config.service';

@Injectable()
export class CacheService {
  private resolvedCacheStrategy: CacheStrategy;
  private cacheStrategyType: string;
  constructor(
    private readonly configService: ConfigService,
    private readonly redisCacheStrategy: RedisCacheStrategy,
  ) {}
  private getCacheStrategyType = (): void => {
    this.cacheStrategyType = this.configService.get('CACHE_SERVICE') || 'redis';
  };
  private setCacheStrategy = (): void => {
    this.getCacheStrategyType();
    const resolvedCacheStrategy = {
      redis: this.redisCacheStrategy,
    };
    this.resolvedCacheStrategy = resolvedCacheStrategy[this.cacheStrategyType];
  };
  public write = (key: string, value): void => {
    console.log('writing the cache strategy....');
    this.setCacheStrategy();
    this.resolvedCacheStrategy.write('', '');
  };
  public get = async (key: string): Promise<string> => {
    this.setCacheStrategy();
    return this.resolvedCacheStrategy.get(key);
  };
}
