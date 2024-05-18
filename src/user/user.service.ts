import { BadGatewayException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}

  private findOneBy(condition): Promise<User> {
    return this.userRepository.findOneBy(condition);
  }
  async create(createUserDto: CreateUserDto) {
    const create = this.userRepository.create();
    if (!create) throw new BadGatewayException();
    return this.userRepository.save(createUserDto);
  }
  async findOne(username: string): Promise<User> {
    return this.findOneBy({ username });
  }
  async findOneById(user_id: string): Promise<User> {
    return this.findOneBy({ user_id });
  }
  async findOneByUserPrimaryId(id: number): Promise<User> {
    return this.findOneBy({ id });
  }
  async findOneByEmail(email: string): Promise<User> {
    return this.findOneBy({ email });
  } 
}
