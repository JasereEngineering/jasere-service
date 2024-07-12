import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserModule } from 'src/user/user.module';
import { JwtModule } from '@nestjs/jwt';
import { CryptographyModule } from 'src/cryptography/cryptography.module';
import { ConfigModule } from 'src/config/config.module';

@Module({
  imports: [
    UserModule,
    ConfigModule.forRoot(process.env.NODE_ENV || 'development'),
    CryptographyModule,
    JwtModule.register({
      global: true,
    }),
  ],
  providers: [AuthService],
  controllers: [AuthController],
})
export class AuthModule {}
