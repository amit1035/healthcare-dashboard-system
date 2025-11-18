const { Message, User } = require('../models');

// Get messages for a user
exports.getMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { senderId: req.user._id },
        { receiverId: req.user._id },
      ],
    })
    .populate('senderId', 'name')
    .populate('receiverId', 'name')
    .sort({ createdAt: 1 });
    
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Send a message
exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body;

    const message = new Message({
      senderId: req.user._id,
      receiverId,
      content,
    });

    await message.save();

    // Populate sender and receiver info
    await message.populate('senderId', 'name');
    await message.populate('receiverId', 'name');

    // Emit real-time event
    req.app.get('io').to(receiverId).emit('new-message', message);

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};