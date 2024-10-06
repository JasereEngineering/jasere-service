import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Logger } from './entities/logger.entity';
import { Repository } from 'typeorm';
import { ConfigService } from 'src/config/config.service';

@Injectable()
export class LoggerService {
  constructor(
    @InjectRepository(Logger)
    private readonly loggerRepository: Repository<Logger>,
    private readonly configService: ConfigService,
  ) {}
  async logActivity(request: string, response: string) {
    const logger = {
      request,
      response,
    };
    const loggerSwitch = this.configService.get('LOGGER_SWITCH');
    if (!loggerSwitch) return;
    return this.loggerRepository.save(logger);
  }
}
