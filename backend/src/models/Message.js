import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChatRoom',
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      trim: true,
    },
    messageType: {
      type: String,
      enum: ['text', 'code', 'ai'],
      default: 'text',
    },
    codeLanguage: String,
    metadata: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

const Message = mongoose.model('Message', messageSchema);

export default Message;
