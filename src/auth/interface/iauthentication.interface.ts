import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { SignInDto } from '../dto/sign-in.dto';
import { RegisterType, SignIn } from '../type/auth.type';
import { RegisterDto } from '../dto/register.dto';

export interface IAuthentication {
  login(signInDto: SignInDto): Promise<SignIn>;
  register(createUserDto: CreateUserDto): Promise<RegisterType>;
}
