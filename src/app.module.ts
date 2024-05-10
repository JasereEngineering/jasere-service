import { Module } from '@nestjs/common';
import { UserModule } from './user/user.module';
import { CreatorService } from './creator/creator.service';
import { AuthModule } from './auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { jwtConstants } from './config/constant';
import { GameModule } from './game/game.module';
import { HelperModule } from './helper/helper.module';
import { LoggerModule } from './logger/logger.module';

@Module({
  imports: [
    UserModule,
    AuthModule,
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: jwtConstants.host,
      port: Number.parseInt(jwtConstants.port) || 0,
      username: jwtConstants.dbUsername,
      password: jwtConstants.dbPassword,
      database: jwtConstants.dbName,
      retryAttempts: 3,
      retryDelay: 3000,
      autoLoadEntities: true,
      synchronize: true,
    }),
    GameModule,
    HelperModule,
    LoggerModule,
  ],
  providers: [CreatorService],
})
export class AppModule {}
