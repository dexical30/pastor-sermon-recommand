import { Test, TestingModule } from '@nestjs/testing';
import { PastorController } from './pastor.controller';
import { PastorService } from './pastor.service';

describe('PastorController', () => {
  let controller: PastorController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PastorController],
      providers: [PastorService],
    }).compile();

    controller = module.get<PastorController>(PastorController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
