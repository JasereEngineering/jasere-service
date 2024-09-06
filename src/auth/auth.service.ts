import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from 'src/config/config.service';
import { Token } from 'src/types/token.type';
import { UserService } from 'src/user/user.service';
import { IGAccessTokenType, SignIn } from './type/auth.type';
import { CustomRestService } from 'src/custom-rest/custom-rest.service';
import { UserType } from 'src/user/enum/user.enum';
import { DataManagerService } from 'src/data-manager/data-manager.service';
import { UserProfile } from 'src/user/user.profile';
import { User } from 'src/user/entities/user.entity';
import { CompleteResetPasswordDto } from './dto/complete-reset-password.dto';

export abstract class AuthService {
  protected jwtService: JwtService;
  protected configService: ConfigService;
  protected dataManagerService: DataManagerService;

  constructor(
    protected readonly userService: UserService,
    jwtService: JwtService,
    configService: ConfigService,
  ) {
    this.jwtService = jwtService;
    this.configService = configService;
  }

  protected async generateTokens(user: UserProfile): Promise<Token> {
    if (!user) throw new UnauthorizedException();
    const [user_id, username] = [
      user.getUserId() || '',
      user.getUsername() || '',
    ];
    const payload = { sub: user_id, username };
    const [access_token, refresh_token] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('AT_SECRET'),
        expiresIn: this.configService.get('AT_EXPIRY'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('RT_SECRET'),
        expiresIn: this.configService.get('RT_EXPIRY'),
      }),
    ]);

    return {
      access_token,
      refresh_token,
    };
  }
  protected requestAccessTokenFromThirdParty = async (
    redirectCode: string,
    customRestService: CustomRestService,
  ): Promise<IGAccessTokenType | null> => {
    // generate the access token from IG to get the access token
    // uncomment the below the code when we are live on social media authentication

    // const form = new FormData();
    // form.append('client_id', this.configService.get('IG_CLIENT_ID'));
    // form.append('client_secret',this.configService.get('IG_CLIENT_SECRET'));
    // form.append('grant_type',this.configService.get('IG_GRANT_TYPE'));
    // form.append('redirect_uri',this.configService.get('IG_REDIRECT_URI'));
    // form.append('code',redirectCode);

    // const getAccessToken = await customRestService.post<FormData>(`${this.configService.get('IG_ACCESS_TOKEN_API')}`,form);
    const access_token = this.configService.get('IG_TEST_ACCESS_TOKEN') || '';
    return {
      access_token,
      user_id: '<<USER_ID_GOTTEN_FROM_THIRD_PARTY>>',
    };
  };
  protected authenticateWithUsername = async (
    username: string,
  ): Promise<User> => await this.userService.authenticateWithUsername(username);
  protected fetchTokenizedAuthenticatedProfile = async (
    username: string,
  ): Promise<SignIn> => {
    const { PLAYER } = UserType;
    const user = await this.userService.getProfile({
      user_type: PLAYER,
      username,
    });
    if (!user) throw new BadRequestException(`unable to locate this user. `);

    const { ...result } = user;
    const tokens = await this.generateTokens(user);

    return {
      result,
      ...tokens,
    };
  };
  public completeReset = async (
    completePasswordResetDto: CompleteResetPasswordDto,
    reset_id: string,
  ): Promise<boolean> =>
    this.userService.completePasswordReset(completePasswordResetDto, reset_id);
}
