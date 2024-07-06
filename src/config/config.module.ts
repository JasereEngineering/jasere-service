import { DynamicModule, Module, Provider } from '@nestjs/common';
import { ConfigService } from './config.service';
import { ProdConfigService } from './prod.config.service';
import { DevelopmentConfigService } from './development.config.service';

@Module({})
export class ConfigModule {
  static forRoot(options?: string): DynamicModule {
    const configOption =
      options === 'production' ? ProdConfigService : DevelopmentConfigService;
    const configProvider: Provider = {
      provide: ConfigService,
      useClass: configOption,
    };
    return {
      module: ConfigModule,
      providers: [configProvider],
      exports: [configProvider],
    };
  }
}
