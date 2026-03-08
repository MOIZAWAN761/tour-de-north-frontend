// src/features/messaging/pages/ConversationsListPage.jsx

import { useGetConversationsQuery } from "@/store/api/messagingApi";
import PageTransition from "@/styles/animations/PageTransition";
import ConversationCard from "../components/ConversationCard";
import EmptyState from "@/components/shared/EmptyState";
import { Loader2, AlertCircle, MessageCircle } from "lucide-react";

export default function ConversationsListPage() {
  const { data, isLoading, error } = useGetConversationsQuery({
    page: 1,
    limit: 50,
  });

  const conversations = data?.data || [];

  return (
    <PageTransition>
      <div className="min-h-screen pb-6">
        {/* Header */}
        <div className="px-4 py-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-heading font-bold">Messages</h1>
              <p className="text-sm text-muted-foreground">
                Chat with officers handling your SOS
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <AlertCircle className="w-12 h-12 text-red-500" />
              <p className="text-sm text-muted-foreground">
                Failed to load conversations
              </p>
            </div>
          )}

          {!isLoading && !error && conversations.length === 0 && (
            <EmptyState
              icon="💬"
              title="No Conversations"
              description="You don't have any active conversations yet. Conversations will appear here once an officer acknowledges your SOS."
            />
          )}

          {!isLoading && !error && conversations.length > 0 && (
            <div className="space-y-3">
              {conversations.map((conversation) => (
                <ConversationCard
                  key={conversation.sosId}
                  conversation={conversation}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
