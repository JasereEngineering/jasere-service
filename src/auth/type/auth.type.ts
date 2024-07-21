import { User } from 'src/user/entities/user.entity';

export type IGAccessTokenType = {
  access_token: string;
  user_id: string;
};
export type RegisterType = {
  result: User | any;
  message: string;
  access_token: string;
  refresh_token: string;
};
export type SignIn = {
  result: User | any;
  access_token: string;
  refresh_token: string;
};
