import cluster, { type ClusterSettings } from "node:cluster";
import { availableParallelism } from "node:os";
import { Application } from "@fastr/core";
import { Container } from "@fastr/invert";
import { Manifest } from "@typeblind/assets";
import { ConfigModule, Env } from "@typeblind/config";
import { Logger } from "@typeblind/logger";
import { Game } from "@typeblind/multiplayer-server";
import { serveRateLimits } from "./app/auth/index.ts";
import { ApplicationModule, kGame, kMain } from "./app/index.ts";
import { ServerModule } from "./server/module.ts";
import { Service } from "./server/service.ts";

// Allow Node to bind to port 80 and 443 without sudo:
// sudo setcap cap_net_bind_service=+ep $(which node)

initErrorHandlers();
if (cluster.isPrimary) {
  Env.probeFilesSync();
  const container = makeContainer();
  Logger.info("Configuration", {
    dataDir: container.get("dataDir"),
    publicDir: container.get("publicDir"),
    canonicalUrl: container.get("canonicalUrl"),
  });
  process.title = "typeblind master process";
  // Attempt counters live here so that all workers share one budget.
  serveRateLimits();
  // One HTTP worker per core the host will actually give us. This used to be a
  // hard-coded four, which on a single-core machine buys nothing and costs a
  // lot: every worker loads its own copy of the bundle and its own runtime, so
  // the three extra ones are hundreds of megabytes spent to contend over the
  // same core. `availableParallelism` respects cgroup limits, so a container
  // capped below the host's core count gets the number it can really use.
  // `HTTP_WORKERS` overrides it when the trade-off should be made by hand.
  const httpWorkers = Math.max(
    1,
    Env.getInteger("HTTP_WORKERS", 0) || availableParallelism(),
  );
  Logger.info("Starting workers", { http: httpWorkers, ws: 1 });
  for (let i = 0; i < httpWorkers; i++) {
    fork({ args: ["http"] });
  }
  fork({ args: ["ws"] });
} else {
  const container = makeContainer();
  const service = container.get(Service);
  switch (process.argv[2]) {
    case "http":
      process.title = "typeblind server worker process";
      service.start({
        app: container.get(Application, kMain),
        port: Env.getPort("SERVER_PORT", 3000),
      });
      break;
    case "ws":
      process.title = "typeblind game server worker process";
      service.start({
        app: container.get(Application, kGame),
        port: Env.getPort("SERVER_PORT_WS", 3001),
      });
      container.get(Game).start();
      break;
  }
}

function makeContainer() {
  const container = new Container();
  container.load(new ConfigModule());
  container.load(new ApplicationModule());
  container.load(new ServerModule());
  container.get(Manifest); // Sanity check.
  return container;
}

function fork(settings: ClusterSettings) {
  cluster.setupPrimary(settings);
  const worker = cluster.fork({});
  worker.on("online", () => {
    Logger.info("Worker started", { pid: worker.process.pid });
  });
  worker.on("exit", (code, signal) => {
    Logger.info("Worker died, starting a new worker", {
      pid: worker.process.pid,
      code,
      signal,
    });
    fork(settings); // Restart failed worker.
  });
}

function initErrorHandlers() {
  process.on("warning", (warning) => {
    Logger.warn("Warning", warning);
  });
  process.on("multipleResolves", (type, promise, reason) => {
    Logger.error("Multiple resolvers", { type, promise, reason });
    process.exit(1);
  });
  process.on("uncaughtException", (error) => {
    Logger.error("Uncaught exception", error);
    process.exit(1);
  });
  process.on("unhandledRejection", (reason) => {
    Logger.error("Unhandled rejection", reason);
    process.exit(1);
  });
}
