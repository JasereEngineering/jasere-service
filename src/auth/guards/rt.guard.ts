import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { TokenGuard } from './token.guard';
import { ConfigService } from 'src/config/config.service';

@Injectable()
export class RtGuard extends TokenGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    super();
  }
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const auth = await this.handleAuthentication(
      context,
      this.reflector,
      this.jwtService,
      this.configService.get('RT_SECRET'),
    );
    return auth;
  }
}
