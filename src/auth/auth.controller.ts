import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignInDto } from './dto/sign-in.dto';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { RtGuard } from './guards/rt.guard';
import { Roles } from 'src/roles/roles.decorator';
import { ConfigService } from 'src/config/config.service';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post('login')
  login(@Body() { username, password }: SignInDto) {
    return this.authService.signIn(username, password);
  }
  @Post('register')
  register(@Body() createUserDto: CreateUserDto) {
    return this.authService.register(createUserDto);
  }

  @Get('refresh-token')
  @Roles('system')
  @UseGuards(RtGuard)
  refreshToken(@Request() request: Request) {
    return this.authService.refreshToken(request['sub'] || '');
  }
}
