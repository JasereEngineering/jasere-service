import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from 'src/config/config.service';
import { Token } from 'src/types/token.type';
import { UserService } from 'src/user/user.service';
import { IGAccessTokenType } from './type/auth.type';
import { CustomRestService } from 'src/custom-rest/custom-rest.service';

export abstract class AuthService {
  protected userService: UserService;
  protected jwtService: JwtService;
  protected configService: ConfigService;

  constructor(
    userService: UserService,
    jwtService: JwtService,
    configService: ConfigService,
  ) {
    this.userService = userService;
    this.jwtService = jwtService;
    this.configService = configService;
  }

  protected async generateTokens(user_id: string): Promise<Token> {
    const user = await this.userService.findOneById(user_id);
    if (!user) throw new UnauthorizedException();
    const payload = { sub: user.user_id, username: user.username };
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
  protected refreshToken = async (user_id: string): Promise<Token> => {
    const { access_token, refresh_token } = await this.generateTokens(user_id);
    return {
      access_token,
      refresh_token,
    };
  };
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
}
