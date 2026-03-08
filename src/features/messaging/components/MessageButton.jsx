// src/features/sos/components/MessageButton.jsx

import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MessageCircle, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function MessageButton({ sosId, status, unreadCount = 0 }) {
  const navigate = useNavigate();
  const isMessagingEnabled =
    status === "acknowledged" || status === "responding";

  if (!isMessagingEnabled) {
    return (
      <div className="mt-3 p-4 rounded-lg bg-muted/50 border flex items-start gap-3">
        <Lock className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Messaging Disabled
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {status === "created"
              ? "Messaging will be enabled once an officer acknowledges this SOS"
              : "This SOS is resolved. Messaging is disabled."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <Button
      onClick={() => navigate(`/home/messages/${sosId}`)}
      className="w-full mt-3 h-12 text-base font-semibold relative"
    >
      <MessageCircle className="w-5 h-5 mr-2" />
      Message Officer
      {unreadCount > 0 && (
        <Badge
          variant="secondary"
          className="ml-auto bg-white text-primary px-2 py-0.5 text-xs font-bold"
        >
          {unreadCount}
        </Badge>
      )}
    </Button>
  );
}
