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
  Put,
} from '@nestjs/common';
import { SignInDto } from './dto/sign-in.dto';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { RtGuard } from './guards/rt.guard';
import { Roles } from 'src/roles/roles.decorator';
import { AuthContextService } from './auth-context.service';
import { ConfigService } from 'src/config/config.service';
import { NotificationService } from 'src/notification/notification.service';
import { RegisterDto } from './dto/register.dto';
import { CompleteRegisterDto } from './dto/complete-register.dto';
import { ResendNotificationDto } from './dto/resend-notification.dto';
import { NotificationMessageBuilder } from 'src/notification/notification-message-builder';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { CompleteResetPasswordDto } from './dto/complete-reset-password.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authContextService: AuthContextService,
    private readonly configService: ConfigService,
    private readonly notificationService: NotificationService,
    private readonly notificationMessageBuilder: NotificationMessageBuilder,
  ) {}

  @Post('login')
  login(@Body() signInDto: SignInDto) {
    return this.authContextService.login(signInDto);
  }
  @Post('register')
  register(@Body() createUserDto: CreateUserDto) {
    return this.authContextService.register(createUserDto);
  }
  @Post('register/start')
  async commenceRegistration(@Body() registerDto: RegisterDto) {
    return await this.authContextService.commenceRegistration(registerDto);
  }
  @Put('register/complete/:verification_id')
  async completeRegistration(
    @Param('verification_id') verification_id: string,
    @Body() completeRegisterDto: CompleteRegisterDto,
  ) {
    return await this.authContextService.completeRegistration(
      completeRegisterDto,
      verification_id,
    );
  }
  @Post('onboarding/send')
  async resendOnboardingNotification(
    @Body() resendNotificationDto: ResendNotificationDto,
  ) {
    return await this.authContextService.resendNotification(
      resendNotificationDto,
    );
  }
  @Post('reset')
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return await this.authContextService.reset(resetPasswordDto);
  }
  @Put('reset/:reset_id')
  async completePasswordReset(
    @Param('reset_id') reset_id: string,
    @Body() completeResetPasswordDto: CompleteResetPasswordDto,
  ) {
    return await this.authContextService.completePasswordReset(
      completeResetPasswordDto,
      reset_id,
    );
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
