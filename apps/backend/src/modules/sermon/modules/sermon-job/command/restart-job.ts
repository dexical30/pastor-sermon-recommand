import { AppModule } from "@/app.module";
import { AdminSermonJobService } from "@/modules/sermon/modules/sermon-job/sermon-job.service";
import { NestFactory } from "@nestjs/core";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

const argv = yargs(hideBin(process.argv))
  .scriptName("restart-job")
  .usage("$0 --jobId <job_id>")
  .option("jobId", {
    alias: "j",
    type: "number",
    demandOption: true,
    describe: "Sermon job id",
  })
  .help()
  .strict()
  .parseSync();

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const sermonJobService = app.get(AdminSermonJobService);

    const job = await sermonJobService.retry(argv.jobId);

    console.log(
      `Sermon job restarted: id=${job.id}, jobId=${job.jobId}, status=${job.status}, step=${job.step}`
    );
  } catch (error: any) {
    console.error(
      "Failed to restart sermon job:",
      error?.message ?? error?.toString?.() ?? error
    );
    process.exitCode = 1;
  } finally {
    await app.close();
  }
}

run();
