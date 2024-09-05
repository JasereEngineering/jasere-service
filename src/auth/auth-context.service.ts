import { BadRequestException, Injectable } from '@nestjs/common';
import { IAuthentication } from './interface/iauthentication.interface';
import { SignInDto } from './dto/sign-in.dto';
import { RegisterType, SignIn } from './type/auth.type';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { AuthService } from './auth.service';
import { Token } from 'src/types/token.type';
import { UserProfile } from 'src/user/user.profile';
import { NotificationService } from 'src/notification/notification.service';
import { UserService } from 'src/user/user.service';
import { JwtService } from '@nestjs/jwt';
import { AuthInstagramService } from './auth-instagram.service';
import { AuthGoogleService } from './auth-google.service';
import { AuthCustomService } from './auth-custom.service';
import { ConfigService } from 'src/config/config.service';
import { SendMailerType } from 'src/notification/type/notification.type';
import { RegisterDto } from './dto/register.dto';
import { NotificationMessageBuilder } from 'src/notification/notification-message-builder';
import { CompleteRegisterDto } from './dto/complete-register.dto';
import { ResendNotificationDto } from './dto/resend-notification.dto';

@Injectable()
export class AuthContextService extends AuthService {
  private authStrategy: IAuthentication;

  constructor(
    private readonly authCustomService: AuthCustomService,
    private readonly authInstagramService: AuthInstagramService,
    private readonly authGoogleService: AuthGoogleService,
    private readonly notificationService: NotificationService,
    private readonly notificationMessageBuilder: NotificationMessageBuilder,
    protected readonly userService: UserService,
    protected readonly jwtService: JwtService,
    protected readonly configService: ConfigService,
  ) {
    super(userService, jwtService, configService);
  }

  private getAuthenticationStrategyType = (
    type: string,
  ): AuthGoogleService | AuthInstagramService | AuthCustomService => {
    const authStrategy = {
      google: this.authGoogleService,
      instagram: this.authInstagramService,
    };
    const authStrategyType = authStrategy[type] || this.authCustomService;
    return authStrategyType;
  };

  private setAuthenticationStrategy = (authStrategy: IAuthentication) =>
    (this.authStrategy = authStrategy);
  public login = async (signInDto: SignInDto): Promise<SignIn> => {
    const { type } = signInDto;
    this.setAuthenticationStrategy(this.getAuthenticationStrategyType(type));
    return this.authStrategy.login(signInDto);
  };

  public register = async (
    createUserDto: CreateUserDto,
  ): Promise<RegisterType> => {
    const { type, email } = createUserDto;
    this.setAuthenticationStrategy(this.getAuthenticationStrategyType(type));
    return await this.authStrategy.register(createUserDto);
  };
  public commenceRegistration = async (registerDto: RegisterDto) => {
    const { email, username } = registerDto;
    const mutatedUsername = username.trim().toLowerCase();
    const commenced = await this.authCustomService.commenceRegistration(
      registerDto,
    );
    const { verification_id } = commenced;
    if (!verification_id)
      throw new BadRequestException('error occurred during registration. ');
    const notificationPayload: SendMailerType = {
      to: email,
      from: this.configService.get('NO_REPLY_SENDER') || '',
      subject: this.configService.get('ONBOARDING_SUBJECT') || '',
      html: this.notificationMessageBuilder.buildEmail({
        type: `onboarding`,
        username: mutatedUsername,
        verification_id,
      }),
    };

    this.notificationService.sendNotification<SendMailerType>(
      notificationPayload,
    );
    return {
      ...commenced,
      step: 0,
    };
  };
  public completeRegistration = async (
    completeRegisterDto: CompleteRegisterDto,
    verification_id: string,
  ) => this.authCustomService.complete(completeRegisterDto, verification_id);
  public refreshToken = async (user: UserProfile): Promise<Token> => {
    const { access_token, refresh_token } = await this.generateTokens(user);
    return {
      access_token,
      refresh_token,
    };
  };
  public resendNotification = async (
    resendNotificationDto: ResendNotificationDto,
  ): Promise<any> => {
    const { email } = resendNotificationDto;
    const user = await this.userService.getUserRecord({ email });
    if (!user)
      throw new BadRequestException(
        'unable to locate user with this email address. ',
      );
    const { username, verification_id } = user;
    const notificationPayload: SendMailerType = {
      to: email,
      from: this.configService.get('NO_REPLY_SENDER') || '',
      subject: this.configService.get('ONBOARDING_SUBJECT') || '',
      html: this.notificationMessageBuilder.buildEmail({
        type: `onboarding`,
        username,
        verification_id,
      }),
    };
    this.notificationService.sendNotification<SendMailerType>(
      notificationPayload,
    );

    return {
      message: `verification email has been resent successfully`,
    };
  };
}
