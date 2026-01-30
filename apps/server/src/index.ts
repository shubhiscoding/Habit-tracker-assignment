import app from './app';
import { config, connectDatabase } from './config';

const start = async () => {
  try {
    // Connect to MongoDB
    await connectDatabase();

    // Start server
    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
      console.log(`Health check: http://localhost:${config.port}/health`);
      console.log(`API base URL: http://localhost:${config.port}/api/v1`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

start();
