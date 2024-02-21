import { Injectable } from '@nestjs/common';

@Injectable()
export class UserService {
  private readonly users = [
    {
      userId: 1,
      username: 'john',
      password: 'changeme',
    },
    {
      userId: 2,
      username: 'maria',
      password: 'guess',
    },
  ];

  async findOne(username: string): Promise<any> {
    return this.users.find((user) => user.username === username);
  }
  async findOneById(id: number): Promise<any> {
    return this.users.find((user) => user.userId === id);
  }

  findAll() {
    return `This action returns all user`;
  }
  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
