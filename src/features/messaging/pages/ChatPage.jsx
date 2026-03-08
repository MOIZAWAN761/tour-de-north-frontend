// src/features/messaging/pages/ChatPage.jsx

import { useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { usePermissions } from "@/hooks/usePermissions";
import {
  useGetConversationQuery,
  useSendMessageMutation,
  useMarkConversationAsReadMutation,
} from "@/store/api/messagingApi";
import PageTransition from "@/styles/animations/PageTransition";
import { Button } from "@/components/ui/button";
import MessageBubble from "../components/MessageBubble";
import ChatInput from "../components/ChatInput";
import SosStatusBadge from "@/features/sos/components/SosStatusBadge";
import { toast } from "sonner";
import {
  ChevronLeft,
  User,
  Loader2,
  AlertCircle,
  Lock,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Helper to get role‑based base path (same as in TopNav)
function getBaseRoute(role, isSuperadmin) {
  if (isSuperadmin) return "/superadmin";
  if (role === "admin" || role === "police") return "/admin";
  return "/home";
}

export default function ChatPage() {
  const { sosId } = useParams();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const { user } = useSelector((state) => state.auth);
  const { role, isSuperadmin } = usePermissions();
  const baseRoute = getBaseRoute(role, isSuperadmin);

  // ✅ Validate sosId
  const parsedSosId = parseInt(sosId);
  if (isNaN(parsedSosId)) {
    return (
      <PageTransition>
        <div className="flex flex-col items-center justify-center min-h-screen gap-3 p-4">
          <AlertCircle className="w-12 h-12 text-red-500" />
          <p className="text-sm text-muted-foreground">
            Invalid conversation ID
          </p>
          <Button
            onClick={() => navigate(`${baseRoute}/messages`)}
            variant="outline"
          >
            Back to Messages
          </Button>
        </div>
      </PageTransition>
    );
  }

  const { data, isLoading, error } = useGetConversationQuery({
    sosId: parsedSosId,
    page: 1,
    limit: 100,
  });

  const [sendMessage, { isLoading: isSending }] = useSendMessageMutation();
  const [markAsRead] = useMarkConversationAsReadMutation();

  const conversationInfo = data?.data?.conversationInfo;
  const messages = data?.data?.messages || [];
  const messagingEnabled = conversationInfo?.messagingEnabled;

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Mark as read when opening chat (only if valid ID)
  useEffect(() => {
    if (parsedSosId) {
      markAsRead(parsedSosId);
    }
  }, [parsedSosId, markAsRead]);

  const handleSendMessage = async (message) => {
    try {
      await sendMessage({
        sosId: parsedSosId,
        message,
      }).unwrap();
    } catch (error) {
      toast.error(error?.data?.message || "Failed to send message");
    }
  };

  const isOwnMessage = (message) => message.sender.type === "user";

  if (isLoading) {
    return (
      <PageTransition>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </PageTransition>
    );
  }

  if (error || !conversationInfo) {
    return (
      <PageTransition>
        <div className="flex flex-col items-center justify-center min-h-screen gap-3 p-4">
          <AlertCircle className="w-12 h-12 text-red-500" />
          <p className="text-sm text-muted-foreground">
            Conversation not found
          </p>
          <Button
            onClick={() => navigate(`${baseRoute}/messages`)}
            variant="outline"
          >
            Back to Messages
          </Button>
        </div>
      </PageTransition>
    );
  }

  const otherParticipant = conversationInfo.admin;

  return (
    <PageTransition>
      <div className="flex flex-col h-screen">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-background border-b">
          <div className="flex items-center gap-3 px-4 py-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(`${baseRoute}/messages`)}
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>

            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-primary" />
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-base font-semibold text-foreground truncate">
                {otherParticipant?.name || "Officer"}
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-muted-foreground">
                  SOS #{parsedSosId}
                </span>
                <span className="text-xs text-muted-foreground">•</span>
                <SosStatusBadge
                  status={conversationInfo.status}
                  className="text-xs"
                />
              </div>
            </div>
          </div>

          {/* Messaging Status Banner */}
          {!messagingEnabled && (
            <div className="px-4 py-2 bg-muted/50 border-t flex items-center gap-2">
              <Lock className="w-4 h-4 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">
                {conversationInfo.status === "created"
                  ? "Messaging will be enabled once an officer acknowledges your SOS"
                  : "This SOS is resolved. You can view past messages but cannot send new ones."}
              </p>
            </div>
          )}
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <Info className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium">No messages yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {messagingEnabled
                    ? "Start a conversation with the officer"
                    : "Messages will appear here once available"}
                </p>
              </div>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isOwnMessage={isOwnMessage(message)}
                />
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Chat Input */}
        <ChatInput
          onSend={handleSendMessage}
          disabled={!messagingEnabled}
          isLoading={isSending}
          placeholder={
            messagingEnabled ? "Type a message..." : "Messaging disabled"
          }
        />
      </div>
    </PageTransition>
  );
}
