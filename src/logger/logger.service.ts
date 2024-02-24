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
  async logActivity(
    request: Request,
    response: Response | any,
    statusCode: number,
  ) {
    const { body, url, method } = request;
    const logger = {
      url,
      body: JSON.stringify(body),
      method,
      response: JSON.stringify(response),
      statusCode,
    };
    return this.loggerRepository.save(logger);
  }
}
