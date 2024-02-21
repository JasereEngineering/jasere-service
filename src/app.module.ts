import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { CreatorService } from './creator/creator.service';
import { AuthModule } from './auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user/entities/user.entity';
import { jwtConstants } from './config/constant';

@Module({
  imports: [
    UserModule,
    AuthModule,
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: jwtConstants.host,
      port: Number.parseInt(jwtConstants.port) || 0,
      username: jwtConstants.dbUsername,
      password: jwtConstants.dbPassword,
      database: jwtConstants.dbName,
      entities: [User],
      retryAttempts: 3,
      retryDelay: 3000,
      autoLoadEntities: false,
      synchronize: true,
    }),
  ],
  controllers: [AppController],
  providers: [AppService, CreatorService],
})
export class AppModule {}
