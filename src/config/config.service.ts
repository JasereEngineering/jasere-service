import { Injectable } from '@nestjs/common';
import { EnvConfig } from './type/envconfig.type';

@Injectable()
export class ConfigService {
  public get(key): string {
    const envConfig = this.load() || {};
    return envConfig ? envConfig[key] || '' : '';
  }
  protected load(): EnvConfig {
    return process.env;
  }
}
