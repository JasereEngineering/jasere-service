import { Test, TestingModule } from '@nestjs/testing';
import { GameSessionLoggerService } from './game-session-logger.service';

describe('GameSessionLoggerService', () => {
  let service: GameSessionLoggerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GameSessionLoggerService],
    }).compile();

    service = module.get<GameSessionLoggerService>(GameSessionLoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
