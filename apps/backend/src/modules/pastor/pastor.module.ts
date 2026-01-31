import { Module } from '@nestjs/common';
import { PastorService } from './pastor.service';
import { PastorController } from './pastor.controller';

@Module({
  controllers: [PastorController],
  providers: [PastorService],
})
export class PastorModule {}
