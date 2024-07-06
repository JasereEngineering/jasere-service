import { Injectable } from '@nestjs/common';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import { EnvConfig } from './type/envconfig.type';

@Injectable()
export class ConfigService {
  constructor() {}
  get(key): string {
    const envConfig = this.load() || {};
    return envConfig[key] || '';
  }
  protected load(): EnvConfig {
    const filePath = `${process.env.NODE_ENV || 'development'}.env`;
    const envFile = path.resolve(__dirname, '../../', filePath);
    const envConfig = dotenv.parse(fs.readFileSync(envFile));
    return envConfig;
  }
}
