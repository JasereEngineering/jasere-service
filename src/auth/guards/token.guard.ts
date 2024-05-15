import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class TokenGuard {
  protected async handleAuthentication(
    context: ExecutionContext,
    reflector: Reflector,
    jwtService: JwtService,
    secretKey: string,
  ): Promise<boolean> {
    try {
      const request = context.switchToHttp().getRequest();
      const token = this.extractTokenFromHeader(request);
      if (!token) throw new UnauthorizedException();
      const payload = await jwtService.verifyAsync(token, {
        secret: secretKey,
      });
      const { sub } = payload;
      const roles = reflector.get<string[]>('roles', context.getHandler());
      if (!roles || !payload) throw new UnauthorizedException();
      request['sub'] = sub;
      return true;
    } catch (e) {
      throw new UnauthorizedException();
    }
  }
  private extractTokenFromHeader(request: Request | any): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
