import { Module } from '@nestjs/common';
import { GenderController } from './gender.controller';
import { GenderService } from './gender.service';
import { GenderRepository } from './repository/gender.repository';
import { Gender } from './entities/gender.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Gender])],
  controllers: [GenderController],
  providers: [GenderService, GenderRepository],
  exports: [GenderService],
})
export class GenderModule {}
