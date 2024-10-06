import { Module } from '@nestjs/common';
import { LoggerService } from './logger.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Logger } from './entities/logger.entity';
import { ConfigModule } from 'src/config/config.module';
import { ConfigService } from 'src/config/config.service';

@Module({
  imports: [TypeOrmModule.forFeature([Logger])],
  providers: [LoggerService, ConfigService],
  exports: [LoggerService],
})
export class LoggerModule {}
