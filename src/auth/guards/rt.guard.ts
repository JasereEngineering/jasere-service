import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { TokenGuard } from './token.guard';
import { jwtConstants } from '../../config/constant';

@Injectable()
export class RtGuard extends TokenGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private jwtService: JwtService,
  ) {
    super();
  }
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const auth = await this.handleAuthentication(
      context,
      this.reflector,
      this.jwtService,
      jwtConstants.rtSecretKey,
    );
    return auth;
  }
}
