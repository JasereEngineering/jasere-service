import { Global, Module } from '@nestjs/common';
import { ExceptionService } from './exception.service';
import { AbstractException } from './core/exception-abstract.service';
import { FactoryException } from '../factories/factory-exception.service';
import { AbstractFactoryException } from '../factories/abstract-factory-exception.service';

@Global()
@Module({
  providers: [
    {
      provide: AbstractFactoryException,
      useClass: FactoryException,
    },
    {
      provide: AbstractException,
      useClass: ExceptionService,
    },
  ],
  exports: [
    {
      provide: AbstractException,
      useClass: ExceptionService,
    },
  ],
})
export class ExceptionModule {}
