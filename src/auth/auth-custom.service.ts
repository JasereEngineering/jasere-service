import { IAuthentication } from './interface/iauthentication.interface';
import { AuthService } from './auth.service';
import { UserService } from 'src/user/user.service';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { CryptographyService } from 'src/cryptography/cryptography.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from 'src/config/config.service';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { User } from 'src/user/entities/user.entity';
import { SignInDto } from './dto/sign-in.dto';
import { SignIn } from './type/auth.type';
import { UserType } from 'src/user/enum/user.enum';
import { RegisterDto } from './dto/register.dto';
import { CompleteRegisterDto } from './dto/complete-register.dto';

@Injectable()
export class AuthCustomService extends AuthService implements IAuthentication {
  private cryptographyService: CryptographyService;
  constructor(
    protected readonly userService: UserService,
    cryptographyService: CryptographyService,
    jwtService: JwtService,
    configService: ConfigService,
  ) {
    super(userService, jwtService, configService);
    this.cryptographyService = cryptographyService;
  }
  private isUserExist = async (info: {
    username: string;
    email: string;
  }): Promise<boolean> => {
    const { PLAYER } = UserType;
    const { username, email } = info;
    const findByUsername = await this.userService.getProfile({
      user_type: PLAYER,
      username,
    });
    if (findByUsername) return true;
    return false;
  };
  public login = async (signInDto: SignInDto): Promise<SignIn> => {
    const { username } = signInDto;
    const errorResponse = `incorrect username/password combination`;
    const authUser = await this.authenticateWithUsername(username);

    if (!authUser) throw new BadRequestException(errorResponse);
    const { username: authUsername } = authUser;
    const pass = signInDto.password || '';
    const comparePassword = await this.cryptographyService.comparePassword({
      hashedPassword: authUser.password,
      pass,
    });
    if (!comparePassword) throw new BadRequestException(errorResponse);
    return await this.fetchTokenizedAuthenticatedProfile(authUsername);
  };
  public register = async (
    createUserDto: CreateUserDto,
  ): Promise<User | any> => {
    try {
      const { PLAYER } = UserType;
      const { email, username } = createUserDto;
      const findByEmail = await this.userService.getProfile({
        user_type: PLAYER,
        email,
      });
      const findByUsername = await this.userService.getProfile({
        user_type: PLAYER,
        username,
      });
      if (findByEmail || findByUsername)
        throw new ConflictException(`this user alreay exists. `);
      const user_id = await this.cryptographyService.hashUsingShaMethod(
        `${username}-${email}`,
      );
      const hashedPassword = await this.cryptographyService.hashPassword(
        createUserDto.password,
      );

      const updatedCreateUserDto = {
        ...createUserDto,
        password: hashedPassword,
        user_id,
      };
      const user = await this.userService.create(updatedCreateUserDto, PLAYER);
      const { access_token, refresh_token } = await this.generateTokens(user);
      const { ...result } = user;

      return {
        result,
        message: `registered successfully. `,
        access_token,
        refresh_token,
      };
    } catch (e) {
      throw e;
    }
  };
  public commenceRegistration = async (
    registerDto: RegisterDto,
  ): Promise<any> => {
    const { PLAYER } = UserType;
    const { username, email } = registerDto;
    const user_id = await this.cryptographyService.hashUsingShaMethod(
      `${username}-${email}`,
    );
    const verification_id = await this.cryptographyService.hashUsingShaMethod(
      user_id,
    );
    const updatedRegisterDto = {
      ...registerDto,
      user_id,
      verification_id,
    };
    const exist = await this.isUserExist(registerDto);
    if (exist) throw new BadRequestException('this username has already taken');
    const findByEmail = await this.userService.getProfile({
      user_type: PLAYER,
      email,
    });
    if (findByEmail)
      throw new BadRequestException(`this email has already been registered. `);
    const user = await this.userService.getUserRecord({ email });
    if (!user) {
      const { PLAYER } = UserType;
      const create = await this.userService.createPartialUser(
        updatedRegisterDto,
        PLAYER,
      );
      return create;
    }

    const { verification_status } = user;
    if (verification_status)
      throw new BadRequestException('this record has already been created. ');

    return {
      step: 1,
      verification_id,
      ...registerDto,
    };
  };
  public complete = async (
    completeRegisterDto: CompleteRegisterDto,
    verification_id: string,
  ): Promise<any> => {
    const { PLAYER } = UserType;
    const pass = completeRegisterDto.password || '';
    if (!pass) throw new BadRequestException('password cannot be empty. ');
    const hashedPassword = await this.cryptographyService.hashPassword(pass);
    const user = await this.userService.getUserRecord({ verification_id });
    if (!user) throw new BadRequestException('invalid verification id');

    const { username, email, user_id } = user;
    const updatedCreateUserDto = Object.assign(user, {
      password: hashedPassword,
      verification_status: true,
      username,
      email,
      user_id,
      firstName: undefined,
      lastName: undefined,
    });

    const create = await this.userService.create(updatedCreateUserDto, PLAYER);
    if (!create)
      throw new InternalServerErrorException(
        'error occurred in setting up user. ',
      );
    const { access_token, refresh_token } = await this.generateTokens(
      await this.userService.getProfile({
        user_type: PLAYER,
        username,
      }),
    );
    const { first_name, last_name, password, ...result } = user;
    return {
      result,
      message: `registered successfully. `,
      access_token,
      refresh_token,
    };
  };
}
