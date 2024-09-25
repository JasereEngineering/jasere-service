import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { UserModule } from 'src/user/user.module';
import { JwtModule } from '@nestjs/jwt';
import { CryptographyModule } from 'src/cryptography/cryptography.module';
import { ConfigModule } from 'src/config/config.module';
import { AuthContextService } from './auth-context.service';
import { HttpModule } from '@nestjs/axios';
import { CustomRestService } from 'src/custom-rest/custom-rest.service';
import { NotificationModule } from 'src/notification/notification.module';
import { AuthCustomService } from './auth-custom.service';
import { AuthInstagramService } from './auth-instagram.service';
import { AuthGoogleService } from './auth-google.service';
import { HelperModule } from 'src/helper/helper.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ResetPassword } from 'src/notification/entities/reset-password.entity';

@Module({
  imports: [
    HttpModule,
    UserModule,
    ConfigModule.forRoot(process.env.NODE_ENV || 'development'),
    CryptographyModule,
    NotificationModule,
    HelperModule,
    TypeOrmModule.forFeature([ResetPassword]),
    JwtModule.register({
      global: true,
    }),
  ],
  providers: [
    AuthContextService,
    CustomRestService,
    AuthCustomService,
    AuthInstagramService,
    AuthGoogleService,
  ],
  controllers: [AuthController],
})
export class AuthModule {}
