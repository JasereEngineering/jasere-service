import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { SignInDto } from '../dto/sign-in.dto';
import { RegisterType, SignIn } from '../type/auth.type';

export interface IAuthentication {
  login(signInDto: SignInDto): Promise<SignIn>;
  register(createUserDto: CreateUserDto): Promise<RegisterType>;
}
