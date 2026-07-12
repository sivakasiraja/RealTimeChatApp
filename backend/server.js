const http = require('http');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { initSocket } = require('./socket/socket');
const messageRoutes = require('./routes/messageRoutes');


dotenv.config();

const app = express();
app.use(express.json());

const corsOrigin = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*';
app.use(cors({ origin: corsOrigin, credentials: true }));

// Basic health route (no chat logic yet)
app.get('/health', (req, res) => {
  res.status(200).json({ ok: true, data: { status: 'ok' } });
});

// Routes
app.use('/', messageRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    error: {
      message: `Route not found: ${req.method} ${req.originalUrl}`,
      code: 'NOT_FOUND'
    }
  });
});

// Centralized error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // eslint-disable-next-line no-console
  console.error('Express error:', err);

  const status = Number.isInteger(err?.status) ? err.status : 500;
  const code = err?.code || 'INTERNAL_SERVER_ERROR';
  const message = err?.message || 'Internal server error';

  if (res.headersSent) return next(err);

  return res.status(status).json({
    ok: false,
    error: {
      message,
      code
    }
  });
});

const server = http.createServer(app);

// Initialize Socket.io
const { Server } = require('socket.io');
const io = new Server(server, {
  // Expo Go / React Native clients often need polling + websocket negotiation
  transports: ['polling', 'websocket'],
  // Explicit default path to avoid client/server path mismatch
  path: '/socket.io',
  cors: {
    origin: corsOrigin,
    credentials: true
  }
});


// Exported so other modules can access it if needed
initSocket(io);

const PORT = process.env.PORT || 4000;

async function start() {
  try {
    await connectDB();
    server.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();

module.exports = { io };


