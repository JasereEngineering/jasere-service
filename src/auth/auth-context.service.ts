import { Injectable } from '@nestjs/common';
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

@Injectable()
export class AuthContextService extends AuthService {
  private authStrategy: IAuthentication;

  constructor(
    private readonly authCustomService: AuthCustomService,
    private readonly authInstagramService: AuthInstagramService,
    private readonly authGoogleService: AuthGoogleService,
    private readonly notificationService: NotificationService,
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

    const registrationStatus = await this.authStrategy.register(createUserDto);
    const { access_token } = registrationStatus;
    const notificationPayload: SendMailerType = {
      to: email,
      from: this.configService.get('NO_REPLY_SENDER') || '',
      subject: 'Registration Email',
      text: 'This is a test message',
      html: '<p>This is a test message',
    };
    if (access_token)
      this.notificationService.sendNotification<SendMailerType>(
        notificationPayload,
      );
    return registrationStatus;
  };
  public refreshToken = async (user: UserProfile): Promise<Token> => {
    const { access_token, refresh_token } = await this.generateTokens(user);
    return {
      access_token,
      refresh_token,
    };
  };
}
