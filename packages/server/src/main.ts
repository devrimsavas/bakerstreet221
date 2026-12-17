/** Entry point: `PORT` and `STATIC_DIR` come from the environment. */
import { startServer } from './server';

const port = Number(process.env.PORT ?? 3005);
const host = process.env.HOST ?? '0.0.0.0';
const staticDir = process.env.STATIC_DIR;

const server = await startServer({ port, host, staticDir });
console.log(`221B Baker Street server on ${host}:${server.port}${staticDir ? `, serving ${staticDir}` : ''}`);

const stop = async () => {
  await server.close();
  process.exit(0);
};
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
