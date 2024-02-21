import { User } from 'src/user/entities/user.entity';

export type SignIn = {
  result: User | any;
  access_token: string;
  refresh_token: string;
};
