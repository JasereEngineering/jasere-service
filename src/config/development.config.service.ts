import { ConfigService } from './config.service';
import { IConfigurable } from './interface/iconfigurable.interface';
import { EnvConfig } from './type/envconfig.type';
export class DevelopmentConfigService
  extends ConfigService
  implements IConfigurable
{
  constructor() {
    super();
  }
  get(key: string) {
    return super.get(key);
  }
  load(): EnvConfig {
    return super.load();
  }
}
