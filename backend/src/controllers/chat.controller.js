import { validationResult } from 'express-validator';
import ChatRoom from '../models/ChatRoom.js';
import Message from '../models/Message.js';
import { askGemini } from '../services/ai.service.js';

export async function listRooms(req, res) {
  const rooms = await ChatRoom.find({ members: req.user._id })
    .populate('members', 'fullName email')
    .sort({ updatedAt: -1 });

  res.json({ rooms });
}

export async function createRoom(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, type, members, organization, team } = req.body;

  const uniqueMembers = Array.from(new Set([...(members ?? []).map((member) => member.toString()), req.user._id.toString()]));

  const room = await ChatRoom.create({
    name,
    type,
    members: uniqueMembers,
    organization,
    team,
    createdBy: req.user._id,
  });

  res.status(201).json({ room });
}

export async function getMessages(req, res) {
  const { roomId } = req.params;

  const messages = await Message.find({ room: roomId })
    .populate('sender', 'fullName email')
    .sort({ createdAt: 1 });

  res.json({ messages });
}

export async function sendMessage(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { roomId } = req.params;
  const { content, messageType, codeLanguage } = req.body;

  const message = await Message.create({
    room: roomId,
    sender: req.user._id,
    content,
    messageType,
    codeLanguage,
  });

  await message.populate('sender', 'fullName email');

  let aiResponse;
  let aiMessage;

  // If the user explicitly asks for AI help with the @ai prefix, we call Gemini and store the generated reply.
  if (content?.trim().startsWith('@ai ')) {
    const prompt = content.replace('@ai', '').trim();
    const history = await Message.find({ room: roomId })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    aiResponse = await askGemini(prompt, history.reverse().map((entry) => ({
      role: entry.sender.toString() === req.user._id.toString() ? 'user' : 'model',
      content: entry.content,
    })));

    aiMessage = await Message.create({
      room: roomId,
      sender: req.user._id,
      content: aiResponse,
      messageType: 'ai',
    });

    await aiMessage.populate('sender', 'fullName email');
  }

  const io = req.app.get('io');
  if (io) {
    io.to(roomId).emit('chatMessage', { roomId, message });
    if (aiMessage) {
      io.to(roomId).emit('chatMessage', { roomId, message: aiMessage });
    }
  }

  res.status(201).json({ message, aiResponse: aiMessage?.content, aiMessage });
}
