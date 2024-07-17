import { Injectable, Request } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Logger } from './entities/logger.entity';
import { Repository } from 'typeorm';
import { Response } from 'express';

@Injectable()
export class LoggerService {
  constructor(
    @InjectRepository(Logger)
    private readonly loggerRepository: Repository<Logger>,
  ) {}
  async logActivity(request: any, response: any) {
    const logger = {
      request,
      response,
    };
    return this.loggerRepository.save(logger);
  }
}
