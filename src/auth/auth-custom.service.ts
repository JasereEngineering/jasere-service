import { IAuthentication } from './interface/iauthentication.interface';
import { AuthService } from './auth.service';
import { UserService } from 'src/user/user.service';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { CryptographyService } from 'src/cryptography/cryptography.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from 'src/config/config.service';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { User } from 'src/user/entities/user.entity';
import { SignInDto } from './dto/sign-in.dto';
import { SignIn } from './type/auth.type';

export class AuthCustomService extends AuthService implements IAuthentication {
  private cryptographyService: CryptographyService;
  constructor(
    userService: UserService,
    cryptographyService: CryptographyService,
    jwtService: JwtService,
    configService: ConfigService,
  ) {
    super(userService, jwtService, configService);
    this.userService = userService;
    this.cryptographyService = cryptographyService;
  }
  public login = async (signInDto: SignInDto): Promise<SignIn> => {
    const { username } = signInDto;
    const errorResponse = `incorrect username/password combination`;
    const user = await this.userService.findOne(username);
    if (!user) throw new BadRequestException(errorResponse);
    const pass = signInDto.password || '';
    const comparePassword = await this.cryptographyService.comparePassword({
      hashedPassword: user?.password,
      pass,
    });
    if (!comparePassword) throw new BadRequestException(errorResponse);

    const { password, user_id, ...result } = user;
    const { access_token, refresh_token } = await this.generateTokens(user_id);

    return {
      result,
      access_token,
      refresh_token,
    };
  };

  public register = async (
    createUserDto: CreateUserDto,
  ): Promise<User | any> => {
    try {
      const { email, username } = createUserDto;
      const findByEmail = await this.userService.findOneByEmail(email);
      const findByUsername = await this.userService.findOne(username);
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
      const user = await this.userService.create(updatedCreateUserDto);
      const { access_token, refresh_token } = await this.generateTokens(
        user_id,
      );
      const { password, ...result } = user;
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
}
