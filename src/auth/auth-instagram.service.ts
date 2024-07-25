import { UserService } from 'src/user/user.service';
import { AuthService } from './auth.service';
import { IAuthentication } from './interface/iauthentication.interface';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from 'src/config/config.service';
import { BadRequestException } from '@nestjs/common';
import { RegisterType, SignIn } from './type/auth.type';
import { CustomRestService } from 'src/custom-rest/custom-rest.service';
import { SignInDto } from './dto/sign-in.dto';

export class AuthInstagramService
  extends AuthService
  implements IAuthentication
{
  private customRestService: CustomRestService;

  constructor(
    userService: UserService,
    jwtService: JwtService,
    configService: ConfigService,
    customRestService: CustomRestService,
  ) {
    super(userService, jwtService, configService);
    this.customRestService = customRestService;
  }

  public login = async (signInDto: SignInDto): Promise<SignIn> => {
    const { redirect_code } = signInDto;
    const { access_token, user_id } =
      await this.requestAccessTokenFromThirdParty(
        redirect_code,
        this.customRestService,
      );
    if (!access_token)
      throw new BadRequestException(
        'An error occurred during IG authentication. ',
      );
    const response = await this.customRestService.get<{ username: string }>(
      `${this.configService.get(
        'IG_GRAPH_API',
      )}?fields=id,username&access_token=${access_token}`,
    );
    const { username } = response;
    if (!username)
      throw new BadRequestException(`Authentication failed on IG. `);
    const user = await this.userService.findOne(username);
    if (!user) throw new BadRequestException(`unable to locate this user. `);

    const { password, ...result } = user;
    const tokens = await this.generateTokens(user_id);

    return {
      result,
      ...tokens,
    };
  };
  public register = async (): Promise<RegisterType> => {
    console.log(
      'this is to register with google.... implement google auth registration',
    );
    return {
      result: '',
      message: `registered successfully. `,
      access_token: '',
      refresh_token: '',
    };
  };
}
