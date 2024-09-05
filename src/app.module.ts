import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { UserModule } from './user/user.module';
import { CreatorService } from './creator/creator.service';
import { AuthModule } from './auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameModule } from './game/game.module';
import { HelperModule } from './helper/helper.module';
import { LoggerModule } from './logger/logger.module';
import { ConfigModule } from './config/config.module';
import { ConfigService } from './config/config.service';
import { LoggerMiddleware } from './logger/logger.middleware';
import { Logger } from './logger/entities/logger.entity';
import { DataManagerService } from './data-manager/data-manager.service';
import { DataManagerModule } from './data-manager/data-manager.module';
import { NotificationModule } from './notification/notification.module';
import { GenderModule } from './gender/gender.module';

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
    TypeOrmModule.forFeature([Logger]),
    GameModule,
    HelperModule,
    LoggerModule,
    DataManagerModule,
    NotificationModule,
    GenderModule,
  ],
  providers: [CreatorService, DataManagerService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
