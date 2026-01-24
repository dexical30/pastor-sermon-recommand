import { Test, TestingModule } from '@nestjs/testing';
import { PastorService } from './pastor.service';

describe('PastorService', () => {
  let service: PastorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PastorService],
    }).compile();

    service = module.get<PastorService>(PastorService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
