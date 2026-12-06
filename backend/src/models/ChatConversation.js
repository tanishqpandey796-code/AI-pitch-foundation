import mongoose from 'mongoose';

const chatConversationSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      unique: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    workerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    participants: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
      ],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 2,
        message: 'Conversation must have exactly two booking participants',
      },
      required: true,
    },
    lastMessage: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    lastMessageAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  { timestamps: true }
);

chatConversationSchema.index({ participants: 1, lastMessageAt: -1 });
chatConversationSchema.index({ customerId: 1, lastMessageAt: -1 });
chatConversationSchema.index({ workerId: 1, lastMessageAt: -1 });

export const ChatConversation = mongoose.model(
  'ChatConversation',
  chatConversationSchema
);
