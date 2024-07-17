import { Injectable, NestMiddleware } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { NextFunction, Response } from 'express';
import { Logger } from './entities/logger.entity';
import { Repository } from 'typeorm';
import { LoggerService } from './logger.service';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Logger)
    private readonly loggerRepository: Repository<Logger>,
    private readonly loggerService: LoggerService,
  ) {}
  use(req: Request, res: Response, next: NextFunction) {
    this.log(res, req);
    next();
  }
  private log = (res: Response, req: Request): void => {
    const { url, method, body } = req;
    const requestLog = JSON.stringify({
      body,
      url,
      method,
    });
    const rawResponse = res.write;
    const rawResponseEnd = res.end;
    const chunkBuffers = [];
    res.write = (...chunks) => {
      const resArgs = [];
      for (let i = 0; i < chunks.length; i++) {
        resArgs[i] = chunks[i];
        if (!resArgs[i]) {
          res.once('drain', res.write);
          i--;
        }
      }
      if (resArgs[0]) {
        chunkBuffers.push(Buffer.from(resArgs[0]));
      }
      return rawResponse.apply(res, resArgs);
    };
    res.end = (...chunk) => {
      const resArgs = [];
      for (let i = 0; i < chunk.length; i++) {
        resArgs[i] = chunk[i];
      }
      if (resArgs[0]) {
        chunkBuffers.push(Buffer.from(resArgs[0]));
      }
      const body = Buffer.concat(chunkBuffers).toString('utf8');
      const responseLog = JSON.stringify({
        statusCode: res.statusCode,
        body: body ? JSON.parse(body) : null,
      });
      this.loggerService.logActivity(requestLog, responseLog);
      rawResponseEnd.apply(res, resArgs);
      return responseLog as unknown as Response;
    };
  };
}
