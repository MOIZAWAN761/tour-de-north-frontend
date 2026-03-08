// src/features/messaging/config/messagingConfig.js

export const MESSAGE_MAX_LENGTH = 1000;

export const SENDER_TYPE = {
  USER: "user",
  ADMIN: "admin",
};

export const TYPING_TIMEOUT = 2000; // 2 seconds

export const MESSAGE_STATUS = {
  SENDING: "sending",
  SENT: "sent",
  FAILED: "failed",
};

export const MESSAGES_PER_PAGE = 100;
export const CONVERSATIONS_PER_PAGE = 50;
