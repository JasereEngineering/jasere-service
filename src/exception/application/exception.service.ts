import { Injectable } from '@nestjs/common';
import { AbstractException } from './core/exception-abstract.service';
import { AbstractFactoryException } from '../factories/abstract-factory-exception.service';

@Injectable()
export class ExceptionService implements AbstractException {
  constructor(private readonly factoryService: AbstractFactoryException) {}
  createException(message: string, type: string): void {
    this.factoryService.create(message, type);
  }
}
