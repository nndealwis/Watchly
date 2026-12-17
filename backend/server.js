import app from './app.js';
import { config } from './config/env.js';
import { ensureDataFile } from './services/fileStorage.js';

const startServer = async () => {
  try {
    await ensureDataFile();
    app.listen(config.port, () => {
      console.log(`Watchly backend running on http://localhost:${config.port} (${config.nodeEnv})`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
