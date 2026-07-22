import dotenv from 'dotenv';

dotenv.config();

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Variable de entorno faltante: ${name}`);
  }
  return value;
}

export const env = {
  nodeEnv: required('NODE_ENV', 'development'),
  port: Number(required('PORT', '3000')),
  dbHost: required('DB_HOST', '127.0.0.1'),
  dbPort: Number(required('DB_PORT', '3307')),
  dbUser: required('DB_USER', 'root'),
  dbPassword: required('DB_PASSWORD', 'root'),
  dbName: required('DB_NAME', 'schedder'),
  appTimezone: required('APP_TIMEZONE', 'America/Mexico_City'),
} as const;
