import { Injectable } from '@nestjs/common';
import { IAuthentication } from './interface/iauthentication.interface';
import { SignInDto } from './dto/sign-in.dto';
import { RegisterType, SignIn } from './type/auth.type';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { AuthService } from './auth.service';
import { Token } from 'src/types/token.type';
import { UserProfile } from 'src/user/user.profile';

@Injectable()
export class AuthContextService extends AuthService {
  private authStrategy: IAuthentication;

  public setAuthenticationStrategy = (
    authStrategy: IAuthentication,
  ): IAuthentication => {
    this.authStrategy = authStrategy;
    return this.authStrategy;
  };
  public login = async (signInDto: SignInDto): Promise<SignIn> =>
    this.authStrategy.login(signInDto);
  public register = async (
    createUserDto: CreateUserDto,
  ): Promise<RegisterType> => this.authStrategy.register(createUserDto);
  public refreshToken = async (user: UserProfile): Promise<Token> => {
    const { access_token, refresh_token } = await this.generateTokens(user);
    return {
      access_token,
      refresh_token,
    };
  };
}
