import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from 'src/user/user.service';
import { SignIn } from 'src/types/signin.type';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { User } from 'src/user/entities/user.entity';
import { CryptographyService } from 'src/cryptography/cryptography.service';
import { Token } from 'src/types/token.type';
import { ConfigService } from 'src/config/config.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UserService,
    private jwtService: JwtService,
    private cryptographyService: CryptographyService,
    private readonly configService: ConfigService,
  ) {}

  private async generateTokens(user_id: string): Promise<Token> {
    const user = await this.usersService.findOneById(user_id);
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
  async signIn(username: string, pass: string): Promise<SignIn> {
    const errorResponse = `incorrect username/password combination`;
    const user = await this.usersService.findOne(username);
    if (!user) throw new BadRequestException(errorResponse);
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
  }
  async register(createUserDto: CreateUserDto): Promise<User | any> {
    try {
      const { email, username } = createUserDto;
      const findByEmail = await this.usersService.findOneByEmail(email);
      const findByUsername = await this.usersService.findOne(username);
      if (findByEmail || findByUsername)
        throw new ConflictException(`this user alreay exists. `);
      const user_id = await this.cryptographyService.hashUsingShaMethod(
        `${username}-${email}`,
      );
      createUserDto['password'] = await this.cryptographyService.hashPassword(
        createUserDto.password,
      );
      createUserDto['user_id'] = user_id;

      const user = await this.usersService.create(createUserDto);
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
  }
  async refreshToken(user_id: string): Promise<Token> {
    const { access_token, refresh_token } = await this.generateTokens(user_id);
    return {
      access_token,
      refresh_token,
    };
  }
}
