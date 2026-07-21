import { createApp } from './app';
import { env } from './config/env';
import { pingDatabase } from './config/db';

async function main() {
  const dbOk = await pingDatabase();
  if (dbOk) {
    console.log(`MySQL conectado (${env.dbHost}:${env.dbPort}/${env.dbName})`);
  } else {
    console.warn(
      `MySQL no disponible en ${env.dbHost}:${env.dbPort} — la app arranca igual; revisa el estado en la home.`,
    );
  }

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`Schedder escuchando en http://localhost:${env.port}`);
  });
}

main().catch((err) => {
  console.error('No se pudo iniciar Schedder:', err);
  process.exit(1);
});
