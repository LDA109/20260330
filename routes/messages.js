const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messages');
const { checkLogin } = require('../utils/authHandler.js');
const { uploadImage } = require('../utils/uploadHandler');

// 1. GET /:userID - Lấy lịch sử chat với 1 user cụ thể
router.get('/:userID', checkLogin, messageController.getMessagesWithUser);

// 2. POST / - Gửi tin nhắn mới (hỗ trợ cả văn bản và file)
// Sử dụng uploadImage.single('file') để bắt file từ field 'file' trong form-data
router.post('/', checkLogin, uploadImage.single('file'), messageController.createMessage);

// 3. GET / - Lấy danh sách tin nhắn cuối cùng (Inbox)
router.get('/', checkLogin, messageController.getLastMessages);

module.exports = router;
