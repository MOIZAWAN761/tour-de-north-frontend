// src/features/messaging/components/MessageBubble.jsx

import { format } from "date-fns";
import { Check, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export default function MessageBubble({ message, isOwnMessage }) {
  return (
    <div
      className={cn(
        "flex mb-3",
        isOwnMessage ? "justify-end" : "justify-start",
      )}
    >
      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-4 py-2",
          isOwnMessage
            ? "bg-primary text-primary-foreground rounded-br-sm"
            : "bg-muted text-foreground rounded-bl-sm",
        )}
      >
        {!isOwnMessage && (
          <p className="text-xs font-medium mb-1 opacity-70">
            {message.sender.name}
          </p>
        )}

        <p className="text-sm leading-relaxed break-words">{message.message}</p>

        <div
          className={cn(
            "flex items-center gap-1 mt-1 text-xs",
            isOwnMessage ? "justify-end opacity-70" : "opacity-60",
          )}
        >
          <span>{format(new Date(message.createdAt), "p")}</span>
          {isOwnMessage && (
            <>
              {message.isRead ? (
                <CheckCheck className="w-3 h-3" />
              ) : (
                <Check className="w-3 h-3" />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
