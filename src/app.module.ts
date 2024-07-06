import { Module } from '@nestjs/common';
import { UserModule } from './user/user.module';
import { CreatorService } from './creator/creator.service';
import { AuthModule } from './auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameModule } from './game/game.module';
import { HelperModule } from './helper/helper.module';
import { LoggerModule } from './logger/logger.module';
import { ConfigModule } from './config/config.module';
import { ConfigService } from './config/config.service';

@Module({
  imports: [
    UserModule,
    AuthModule,
    ConfigModule.forRoot(process.env.NODE_ENV || 'development'),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule.forRoot(process.env.NODE_ENV || 'development')],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('HOST'),
        url: configService.get('DB_URL'),
        retryDelay: 0,
        autoLoadEntities: true,
        synchronize: true,
        retryAttempts: 3,
      }),
    }),
    GameModule,
    HelperModule,
    LoggerModule,
  ],
  providers: [CreatorService],
})
export class AppModule {}
