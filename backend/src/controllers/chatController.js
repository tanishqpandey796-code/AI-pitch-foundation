import {
  listUserConversations,
  listConversationMessages,
  sendMessageToConversation,
  markConversationMessagesRead,
} from '../services/chatService.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getConversations = asyncHandler(async (req, res) => {
  const result = await listUserConversations(req.user, req.query);
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        result.items,
        'Conversations fetched successfully',
        result.meta
      )
    );
});

export const getConversationMessages = asyncHandler(async (req, res) => {
  const result = await listConversationMessages(
    req.params.id,
    req.user,
    req.query
  );
  res.status(200).json(
    new ApiResponse(
      200,
      {
        conversation: result.conversation,
        messages: result.items,
      },
      'Messages fetched successfully',
      result.meta
    )
  );
});

export const postConversationMessage = asyncHandler(async (req, res) => {
  const message = await sendMessageToConversation({
    conversationId: req.params.id,
    user: req.user,
    rawMessage: req.body.message,
  });

  res
    .status(201)
    .json(new ApiResponse(201, message, 'Message sent successfully'));
});

export const patchConversationRead = asyncHandler(async (req, res) => {
  const result = await markConversationMessagesRead(req.params.id, req.user);
  res
    .status(200)
    .json(new ApiResponse(200, result, 'Conversation marked as read'));
});
