import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
  Request,
  Query,
  Param,
  Redirect,
} from '@nestjs/common';
import { SignInDto } from './dto/sign-in.dto';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { RtGuard } from './guards/rt.guard';
import { Roles } from 'src/roles/roles.decorator';
import { AuthContextService } from './auth-context.service';
import { AuthGoogleService } from './auth-google.service';
import { AuthInstagramService } from './auth-instagram.service';
import { AuthCustomService } from './auth-custom.service';
import { UserService } from 'src/user/user.service';
import { CryptographyService } from 'src/cryptography/cryptography.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from 'src/config/config.service';
import { CustomRestService } from 'src/custom-rest/custom-rest.service';
import { DataManagerService } from 'src/data-manager/data-manager.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authContextService: AuthContextService,
    private readonly userService: UserService,
    private readonly cryptographyService: CryptographyService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly customRestService: CustomRestService,
  ) {}

  private getAuthenticationStrategyType = (
    type: string,
  ): AuthGoogleService | AuthInstagramService | AuthCustomService => {
    const authStrategy = {
      google: new AuthGoogleService(
        this.userService,
        this.jwtService,
        this.configService,
      ),
      instagram: new AuthInstagramService(
        this.userService,
        this.jwtService,
        this.configService,
        this.customRestService,
      ),
    };
    const authStrategyType =
      authStrategy[type] ||
      new AuthCustomService(
        this.userService,
        this.cryptographyService,
        this.jwtService,
        this.configService,
      );

    return authStrategyType;
  };
  @Post('login')
  login(@Body() signInDto: SignInDto) {
    const { type } = signInDto;
    return this.authContextService
      .setAuthenticationStrategy(this.getAuthenticationStrategyType(type))
      .login(signInDto);
  }
  @Post('register')
  register(@Body() createUserDto: CreateUserDto) {
    const { type } = createUserDto;
    return this.authContextService
      .setAuthenticationStrategy(this.getAuthenticationStrategyType(type))
      .register(createUserDto);
  }

  @Get('refresh-token')
  @Roles('system')
  @UseGuards(RtGuard)
  refreshToken(@Request() request: Request) {
    return this.authContextService.refreshToken(request['sub'] || '');
  }

  @Post('callback/login/:social')
  @Roles('system')
  @Redirect('', 302)
  callBackFromMeta(
    @Query('code') code: string,
    @Param('social') social: string,
  ) {
    return {
      url: `${this.configService.get(
        'APP_URL',
      )}/redirect_code=${code}&social=${social}`,
    };
  }
}
