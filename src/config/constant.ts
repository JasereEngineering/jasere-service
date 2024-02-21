import * as dotenv from 'dotenv';
dotenv.config();

export const jwtConstants = {
  atSecretKey: `${process.env.AT_SECRET}`,
  rtSecretKey: `${process.env.RT_SECRET}`,
  atExpiry: `${process.env.AT_EXPIRY}`,
  rtExpiry: `${process.env.RT_EXPIRY}`,
};
