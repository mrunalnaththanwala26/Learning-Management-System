import app from './app.js';
import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { ensureBootstrapAdmin } from './seeds/ensureBootstrapAdmin.js';

async function start() {
  await connectDatabase();
  await ensureBootstrapAdmin();
  app.listen(env.port, () => {
    console.log(`API listening on http://localhost:${env.port}`);
    console.log(`Swagger UI: http://localhost:${env.port}/api-docs`);
  });
}

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
