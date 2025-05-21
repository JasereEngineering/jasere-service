import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotImplementedException,
  UnauthorizedException,
} from '@nestjs/common';
import { AbstractFactoryException } from './abstract-factory-exception.service';

@Injectable()
export class FactoryException implements AbstractFactoryException {
  create(message: string, type: string) {
    const exceptionTypes = {
      'bad-request': new BadRequestException(message),
      conflict: new ConflictException(message),
      'internal-error': new InternalServerErrorException(message),
      unauthorized: new UnauthorizedException(message),
      'not-implemented': new NotImplementedException(message),
    };
    throw exceptionTypes[type] || new InternalServerErrorException(message);
  }
}
