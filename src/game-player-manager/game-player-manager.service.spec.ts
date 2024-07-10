import { Test, TestingModule } from '@nestjs/testing';
import { GamePlayerManagerService } from './game-player-manager.service';

describe('GamePlayerManagerService', () => {
  let service: GamePlayerManagerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GamePlayerManagerService],
    }).compile();

    service = module.get<GamePlayerManagerService>(GamePlayerManagerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
