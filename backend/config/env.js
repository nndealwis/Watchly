import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(BACKEND_ROOT, '.env') });

const resolvedDataFile = path.resolve(
  BACKEND_ROOT,
  process.env.DATA_FILE || './data/movies.json'
);

// Prevent path traversal outside the backend directory
if (!resolvedDataFile.startsWith(BACKEND_ROOT + path.sep)) {
  throw new Error('DATA_FILE must reside within the backend directory');
}

export const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  backendRoot: BACKEND_ROOT,
  dataFilePath: resolvedDataFile,
};
