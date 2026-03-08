// src/features/messaging/components/ConversationCard.jsx

import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import SosStatusBadge from "@/features/sos/components/SosStatusBadge";
import { formatDistanceToNow } from "date-fns";
import { User, Clock, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions";

// Helper to get role‑based base path (same as in TopNav)
function getBaseRoute(role, isSuperadmin) {
  if (isSuperadmin) return "/superadmin";
  if (role === "admin" || role === "police") return "/admin";
  return "/home";
}

export default function ConversationCard({ conversation }) {
  const { role, isSuperadmin } = usePermissions();
  const baseRoute = getBaseRoute(role, isSuperadmin);

  const {
    sosId,
    status,
    participant,
    lastMessage,
    lastMessageAt,
    unreadCount,
    messagingEnabled,
  } = conversation;

  return (
    <Link to={`${baseRoute}/messages/${sosId}`}>
      <Card
        className={cn(
          "hover:shadow-md transition-shadow cursor-pointer",
          unreadCount > 0 && "bg-primary/5",
        )}
      >
        <CardContent className="p-3">
          {" "}
          {/* reduced padding */}
          <div className="flex items-start gap-2">
            {" "}
            {/* reduced gap */}
            {/* Avatar - smaller */}
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-primary" />
            </div>
            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-0.5">
                {" "}
                {/* tighter */}
                <h3 className="font-semibold text-sm truncate">
                  {" "}
                  {/* smaller text */}
                  {participant?.name || "Unknown"}
                </h3>
                {unreadCount > 0 && (
                  <Badge
                    variant="destructive"
                    className="ml-2 text-[10px] px-1.5 py-0"
                  >
                    {unreadCount}
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-1.5 mb-1 text-xs">
                {" "}
                {/* tighter */}
                <span className="text-muted-foreground">SOS #{sosId}</span>
                <span className="text-muted-foreground">•</span>
                <SosStatusBadge
                  status={status}
                  className="text-[10px] px-1.5"
                />
              </div>

              {lastMessage && (
                <p className="text-xs text-muted-foreground line-clamp-1 mb-1">
                  {lastMessage}
                </p>
              )}

              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>
                  {lastMessageAt
                    ? formatDistanceToNow(new Date(lastMessageAt), {
                        addSuffix: true,
                      })
                    : "No messages yet"}
                </span>
              </div>

              {!messagingEnabled && (
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-1">
                  <Lock className="w-3 h-3" />
                  <span>Messaging disabled</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
