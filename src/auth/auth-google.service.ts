import { IAuthentication } from './interface/iauthentication.interface';
import { AuthService } from './auth.service';
import { UserService } from 'src/user/user.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from 'src/config/config.service';
import { SignInDto } from './dto/sign-in.dto';
import { RegisterType, SignIn } from './type/auth.type';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AuthGoogleService extends AuthService implements IAuthentication {
  constructor(
    userService: UserService,
    jwtService: JwtService,
    configService: ConfigService,
  ) {
    super(userService, jwtService, configService);
  }
  public login = async (signInDto: SignInDto): Promise<SignIn> => {
    console.log(signInDto);
    // 651236918077-hr1es80nl86jhs81jlqmegu4p0a6o6oc.apps.googleusercontent.com
    console.log('this is to login with google.... implement google auth');
    return {
      result: '',
      access_token: '',
      refresh_token: '',
    };
  };
  public register = async (
    createUserDto: CreateUserDto,
  ): Promise<RegisterType> => {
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
