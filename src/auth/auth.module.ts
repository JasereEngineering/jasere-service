import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { UserModule } from 'src/user/user.module';
import { JwtModule } from '@nestjs/jwt';
import { CryptographyModule } from 'src/cryptography/cryptography.module';
import { ConfigModule } from 'src/config/config.module';
import { AuthContextService } from './auth-context.service';
import { HttpModule } from '@nestjs/axios';
import { CustomRestService } from 'src/custom-rest/custom-rest.service';

@Module({
  imports: [
    HttpModule,
    UserModule,
    ConfigModule.forRoot(process.env.NODE_ENV || 'development'),
    CryptographyModule,
    JwtModule.register({
      global: true,
    }),
  ],
  providers: [AuthContextService, CustomRestService],
  controllers: [AuthController],
})
export class AuthModule {}
