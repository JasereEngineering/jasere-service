import { Module } from '@nestjs/common';
import { CacheService } from './cache.service';
import { ConfigModule } from 'src/config/config.module';
import { RedisCacheStrategy } from './redis-cache.strategy';

@Module({
  imports: [ConfigModule.forRoot(process.env.NODE_ENV || 'development')],
  providers: [CacheService, RedisCacheStrategy],
  exports: [CacheService],
})
export class CacheModule {}
