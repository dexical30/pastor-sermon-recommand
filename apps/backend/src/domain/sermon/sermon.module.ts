import { Module } from '@nestjs/common';
import { SermonService } from './sermon.service';
import { SermonController } from './sermon.controller';

@Module({
  controllers: [SermonController],
  providers: [SermonService],
})
export class SermonModule {}
