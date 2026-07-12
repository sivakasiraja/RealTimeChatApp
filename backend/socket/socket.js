function initSocket(io) {
  if (!io) throw new Error('Socket.io instance is required');

  // username -> socket.id set
  const onlineUsers = new Map();

  const normalizeUsername = (u) => {
    if (typeof u !== 'string') return null;
    const v = u.trim();
    if (!v) return null;
    return v;
  };

  const isPlainObject = (v) => {
    if (v === null || typeof v !== 'object') return false;
    const proto = Object.getPrototypeOf(v);
    return proto === Object.prototype || proto === null;
  };

  const setUserOnline = (username, socketId) => {
    if (!onlineUsers.has(username)) onlineUsers.set(username, new Set());
    onlineUsers.get(username).add(socketId);
  };

  const setUserOffline = (username, socketId) => {
    if (!onlineUsers.has(username)) return;
    const set = onlineUsers.get(username);
    set.delete(socketId);
    if (set.size === 0) onlineUsers.delete(username);
  };

  const emitOnlineUsers = () => {
    io.emit('online_users', Array.from(onlineUsers.keys()));
  };

  io.on('connection', (socket) => {
    // Track username per socket (set by send_message/typing)

    let currentUsername = null;


    const updateUsernameFromClient = (maybeUsername) => {
      const u = normalizeUsername(maybeUsername);
      if (!u) return;
      if (currentUsername === u) return;

      if (currentUsername) setUserOffline(currentUsername, socket.id);
      currentUsername = u;
      setUserOnline(currentUsername, socket.id);
      emitOnlineUsers();
    };

    socket.on('disconnect', () => {

      if (currentUsername) {
        setUserOffline(currentUsername, socket.id);
        emitOnlineUsers();
      }
    });

    socket.on('send_message', async (payload, callback) => {
      // Always remove username only if payload valid
      try {
        if (typeof callback !== 'function') {
          // ack is optional but for production we expect it; still do not crash
          // eslint-disable-next-line no-unused-vars
          callback = null;
        }

        if (!isPlainObject(payload)) {
          if (callback) callback({ ok: false, error: 'Malformed payload' });
          return;
        }

        const { username, message } = payload;

        const u = normalizeUsername(username);
        if (!u) {
          if (callback) callback({ ok: false, error: 'username is required' });
          return;
        }

        if (typeof message !== 'string' || message.trim().length === 0) {
          if (callback) callback({ ok: false, error: 'message is required' });
          return;
        }

        updateUsernameFromClient(u);

        const Message = require('../models/Message');
        const saved = await Message.create({
          username: u,
          message: message.trim()
        });

        io.emit('new_message', saved);

        if (callback) callback({ ok: true, data: saved });
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('send_message error:', err);
        if (typeof callback === 'function') {
          callback({ ok: false, error: 'Failed to send message' });
        }
      }
    });

    socket.on('typing', (payload) => {
      try {
        if (!isPlainObject(payload)) return;
        const { username } = payload;
        const u = normalizeUsername(username);
        if (!u) return;

        updateUsernameFromClient(u);
        socket.broadcast.emit('typing', { username: u });
      } catch (_) {
        // swallow to avoid crashing socket handler
      }
    });

    socket.on('stop_typing', (payload) => {
      try {
        if (!isPlainObject(payload)) return;
        const { username } = payload;
        const u = normalizeUsername(username);
        if (!u) return;

        updateUsernameFromClient(u);
        socket.broadcast.emit('stop_typing', { username: u });
      } catch (_) {
        // swallow to avoid crashing socket handler
      }
    });

    socket.on('error', () => {
      // no-op; prevent uncaught listener errors
    });

    // Let client receive initial online list immediately
    emitOnlineUsers();
  });
}

module.exports = { initSocket };



