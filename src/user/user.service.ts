import { BadGatewayException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}

  private async findOneBy(condition): Promise<User> {
    const user = plainToInstance(
      User,
      await this.userRepository.findOneBy(condition),
    );
    return user;
  }
  async create(createUserDto: CreateUserDto) {
    const create = this.userRepository.create();
    if (!create) throw new BadGatewayException();
    return this.userRepository.save(createUserDto);
  }
  async findOne(username: string): Promise<User> {
    return await this.findOneBy({ username });
  }
  async findOneById(user_id: string): Promise<User> {
    return await this.findOneBy({ user_id });
  }
  async findOneByUserPrimaryId(id: number): Promise<User> {
    return await this.findOneBy({ id });
  }
  async findOneByEmail(email: string): Promise<User> {
    return this.findOneBy({ email });
  }
}
