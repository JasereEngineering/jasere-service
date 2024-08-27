import { Test, TestingModule } from '@nestjs/testing';
import { CustomRestService } from './custom-rest.service';

describe('CustomRestService', () => {
  let service: CustomRestService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CustomRestService],
    }).compile();

    service = module.get<CustomRestService>(CustomRestService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
