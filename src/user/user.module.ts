import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { GameModule } from 'src/game/game.module';
import { ConfigService } from 'src/config/config.service';
import { UserProfileFactory } from './user.profile.factory';
import { PlayerProfileStrategy } from './player.profile.strategy';
import { DataManagerModule } from 'src/data-manager/data-manager.module';
import { CreateGame } from 'src/game/entities/create-game.entity';
import { GenderModule } from 'src/gender/gender.module';
import { CryptographyModule } from 'src/cryptography/cryptography.module';

@Module({
  imports: [
    GameModule,
    DataManagerModule,
    GenderModule,
    TypeOrmModule.forFeature([User, CreateGame]),
    CryptographyModule,
  ],
  controllers: [UserController],
  providers: [
    UserService,
    ConfigService,
    UserProfileFactory,
    PlayerProfileStrategy,
  ],
  exports: [UserService],
})
export class UserModule {}
