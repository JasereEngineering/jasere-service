import * as dotenv from 'dotenv';
dotenv.config();

export const jwtConstants = {
  atSecretKey: `${process.env.AT_SECRET}`,
  rtSecretKey: `${process.env.RT_SECRET}`,
  atExpiry: `${process.env.AT_EXPIRY}`,
  rtExpiry: `${process.env.RT_EXPIRY}`,
  host: `${process.env.HOST}`,
  port: `${process.env.PORT}`,
  dbUsername: `${process.env.DB_USERNAME}`,
  dbPassword: `${process.env.DB_PASSWORD}`,
  dbName: `${process.env.DB_NAME}`,
  dbUrl: `${process.env.DATBASE_URL}`,
};
