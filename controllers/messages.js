const Message = require('../schemas/messages');
const mongoose = require('mongoose');

const messageController = {
    // 1. GET /:userID - Lấy lịch sử tin nhắn giữa 2 người
    getMessagesWithUser: async (req, res) => {
        try {
            const myId = req.userId;
            const otherUserId = req.params.userID;
            const limit = parseInt(req.query.limit) || 20; // Khuyên dùng: 20 tin nhắn mỗi trang
            const page = parseInt(req.query.page) || 1;
            const skip = (page - 1) * limit;

            const messages = await Message.find({
                $or: [
                    { from: myId, to: otherUserId },
                    { from: otherUserId, to: myId }
                ]
            })
            .sort({ createdAt: -1 }) // Tin nhắn mới nhất lên đầu
            .skip(skip)
            .limit(limit)
            .populate('from', 'username avatarUrl') // Bao gồm chi tiết sender
            .populate('to', 'username avatarUrl');   // Bao gồm chi tiết receiver

            res.status(200).json({
                success: true,
                data: messages,
                pagination: {
                    page,
                    limit
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // 2. POST / - Gửi tin nhắn mới (văn bản hoặc file)
    createMessage: async (req, res) => {
        try {
            const from = req.userId;
            const { to, text } = req.body;
            let messageContent = {};

            // "Bẫy": Kiểm tra xem có file được tải lên không
            if (req.file) {
                messageContent = {
                    type: 'file',
                    text: req.file.path // Lưu đường dẫn file
                };
            } else {
                messageContent = {
                    type: 'text',
                    text: text || '' // Nội dung tin nhắn văn bản
                };
            }

            const newMessage = new Message({
                from,
                to,
                messageContent
            });

            await newMessage.save();
            
            // Populate thông tin để trả về
            const populatedMessage = await Message.findById(newMessage._id)
                .populate('from', 'username avatarUrl')
                .populate('to', 'username avatarUrl');

            res.status(201).json({
                success: true,
                data: populatedMessage
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // 3. GET / - Lấy tin nhắn cuối cùng của mỗi cuộc hội thoại
    getLastMessages: async (req, res) => {
        try {
            const myId = new mongoose.Types.ObjectId(req.userId);

            // "Bẫy" lớn nhất: Aggregation để lấy tin nhắn cuối cùng
            const lastMessages = await Message.aggregate([
                // B1: Lọc tin nhắn của user hiện tại
                {
                    $match: {
                        $or: [{ from: myId }, { to: myId }]
                    }
                },
                // B2: Sắp xếp theo thời gian giảm dần
                { $sort: { createdAt: -1 } },
                // B3: Xác định đối tác (partner) trong cuộc hội thoại
                {
                    $addFields: {
                        partnerId: {
                            $cond: {
                                if: { $eq: ['$from', myId] },
                                then: '$to',
                                else: '$from'
                            }
                        }
                    }
                },
                // B4: Nhóm theo partnerId và lấy tin nhắn đầu tiên (mới nhất)
                {
                    $group: {
                        _id: '$partnerId',
                        lastMessage: { $first: '$$ROOT' }
                    }
                },
                // B5: Lookup để lấy thông tin Partner (username, avatarUrl)
                {
                    $lookup: {
                        from: 'users', // Tên collection trong DB (thường là số nhiều)
                        localField: '_id',
                        foreignField: '_id',
                        as: 'partnerDetail'
                    }
                },
                { $unwind: '$partnerDetail' },
                // B6: Format lại kết quả trả về
                {
                    $project: {
                        _id: 0,
                        partner: {
                            _id: '$partnerDetail._id',
                            username: '$partnerDetail.username',
                            avatarUrl: '$partnerDetail.avatarUrl'
                        },
                        message: '$lastMessage'
                    }
                },
                // B7: Sắp xếp danh sách hộp thư theo tin nhắn mới nhất
                { $sort: { 'message.createdAt': -1 } }
            ]);

            res.status(200).json({
                success: true,
                data: lastMessages
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
};

module.exports = messageController;
