import { Module } from '@nestjs/common';
import { UserModule } from './user/user.module';
import { CreatorService } from './creator/creator.service';
import { AuthModule } from './auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { jwtConstants } from './config/constant';
import { GameModule } from './game/game.module';
import { HelperModule } from './helper/helper.module';
import { LoggerModule } from './logger/logger.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    UserModule,
    AuthModule,
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: 'postgres://postgres.vtutqlzgauzjxqwyjqio:Jaserepassword123!@aws-0-us-west-1.pooler.supabase.com:5432/postgres',
      // host: jwtConstants.host,
      // port: Number.parseInt(jwtConstants.port) || 0,
      // username: jwtConstants.dbUsername,
      // password: jwtConstants.dbPassword,
      // database: jwtConstants.dbName,
      // host: 'host.docker.internal',
      // port: 5432,
      // username: 'postgres',
      // password: 'jaserepassword123!',
      // database: 'jasere',
      retryDelay: 3000,
      autoLoadEntities: true,
      synchronize: true,
      retryAttempts: 3,
    }),
    GameModule,
    HelperModule,
    LoggerModule,
  ],
  providers: [CreatorService],
})
export class AppModule {}
