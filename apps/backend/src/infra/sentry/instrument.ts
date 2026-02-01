// Import with `const Sentry = require("@sentry/nestjs");` if you are using CJS
import { environment } from "@infra/environment";
import * as Sentry from "@sentry/nestjs";

Sentry.init({
  dsn: environment.sentry.dsn,
  // Setting this option to true will send default PII data to Sentry.
  // For example, automatic IP address collection on events
  sendDefaultPii: true,
});
