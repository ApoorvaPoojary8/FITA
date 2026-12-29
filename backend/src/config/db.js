const mongoose = require('mongoose');

const READY_STATE_MAP = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

const registerConnectionListeners = () => {
  if (listenersRegistered) return;

  mongoose.connection.on('connected', () => {
    console.log(
      `[MongoDB] Connected to "${mongoose.connection.name}" at ${mongoose.connection.host}`
    );
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB] Connection lost.');
  });

  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB] Runtime error:', err.message);
  });

  listenersRegistered = true;
};

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  registerConnectionListeners();

  mongoose.set('strictQuery', true);

  return mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
};

const getDatabaseStatus = () =>
  READY_STATE_MAP[mongoose.connection.readyState] || 'unknown';

module.exports = {
  connectDB,
  disconnectDB,
  getDatabaseStatus,
};
