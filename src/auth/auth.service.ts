import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from 'src/user/user.service';
import { jwtConstants } from '../config/constant';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UserService,
    private jwtService: JwtService,
  ) {}

  async signIn(username: string, pass: string): Promise<any> {
    const user = await this.usersService.findOne(username);
    if (user?.password !== pass) {
      throw new UnauthorizedException();
    }
    const { password, ...result } = user;
    const payload = { sub: result.userId, username: result.username };
    const [access_token, refresh_token] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: jwtConstants.atSecretKey,
        expiresIn: jwtConstants.atExpiry,
      }),
      this.jwtService.signAsync(payload, {
        secret: jwtConstants.rtSecretKey,
        expiresIn: jwtConstants.rtExpiry,
      }),
    ]);

    return {
      result,
      access_token,
      refresh_token,
    };
  }
  async refreshToken(): Promise<boolean> {
    return true;
  }
}
