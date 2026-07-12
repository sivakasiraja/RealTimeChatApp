const Message = require('../models/Message');

function createHttpError(status, code, message) {
  const err = new Error(message);
  err.status = status;
  err.code = code;
  return err;
}

function validateSendMessageInput({ username, message }) {
  if (typeof username !== 'string' || username.trim().length === 0) {
    return { ok: false, error: { message: 'username is required', code: 'VALIDATION_USERNAME' } };
  }

  if (typeof message !== 'string' || message.trim().length === 0) {
    return { ok: false, error: { message: 'message is required', code: 'VALIDATION_MESSAGE' } };
  }

  return { ok: true };
}

async function sendMessage(req, res, next) {
  try {
    const { username, message } = req.body || {};

    const validation = validateSendMessageInput({ username, message });
    if (!validation.ok) {
      throw createHttpError(400, validation.error.code, validation.error.message);
    }

    const saved = await Message.create({
      username: username.trim(),
      message: message.trim()
    });

    // Do NOT emit Socket.io events from HTTP routes to avoid duplicates.
    return res.status(201).json({ ok: true, data: saved });
  } catch (err) {
    return next(err);
  }
}

async function getChatHistory(req, res, next) {
  try {
    const messages = await Message.find({}).sort({ timestamp: 1 });
    return res.status(200).json({ ok: true, data: messages });
  } catch (err) {
    throw createHttpError(500, 'FAILED_TO_LOAD_CHAT_HISTORY', 'Failed to load chat history');
  }
}

module.exports = {
  sendMessage,
  getChatHistory
};


