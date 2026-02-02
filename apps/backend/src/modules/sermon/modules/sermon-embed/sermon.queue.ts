import { BullModule, InjectQueue } from "@nestjs/bullmq";

const QUEUE_NAME = "sermon";

export const EMBED_JOB_NAME = "embed";

export const registerQueue = () =>
  BullModule.registerQueue({
    name: QUEUE_NAME,
  });

export const SermonQueue = () => {
  return InjectQueue(QUEUE_NAME);
};
