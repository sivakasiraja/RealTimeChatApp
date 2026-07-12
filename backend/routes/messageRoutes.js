const express = require('express');
const { sendMessage, getChatHistory } = require('../controllers/messageController');

const router = express.Router();

router.post('/api/messages', sendMessage);
router.get('/api/messages', getChatHistory);

module.exports = router;

