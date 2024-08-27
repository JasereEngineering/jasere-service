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
import { ConfigService } from 'src/config/config.service';
import { NotificationService } from 'src/notification/notification.service';
import { SendMailerType } from 'src/notification/type/notification.type';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authContextService: AuthContextService,
    private readonly configService: ConfigService,
    private readonly notificationService: NotificationService,
  ) {}

  @Post('login')
  login(@Body() signInDto: SignInDto) {
    return this.authContextService.login(signInDto);
  }
  @Post('register')
  register(@Body() createUserDto: CreateUserDto) {
    return this.authContextService.register(createUserDto);
  }

  @Get('refresh-token')
  @Roles('system')
  @UseGuards(RtGuard)
  refreshToken(@Request() request: Request) {
    return this.authContextService.refreshToken(request['sub'] || '');
  }

  @Post('email/send')
  @Roles('user')
  sendEmail() {
    return this.notificationService.sendNotification<SendMailerType>({
      to: 'osahonmichael@yahoo.com',
      from: 'no-reply@jaseregames.com',
      subject: 'Test subject',
      text: 'This is a test message',
      html: '<p>This is a test message</p>',
    });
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
