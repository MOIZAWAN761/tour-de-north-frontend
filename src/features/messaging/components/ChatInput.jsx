// src/features/messaging/components/ChatInput.jsx

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Loader2 } from "lucide-react";
import { MESSAGE_MAX_LENGTH } from "../config/messagingConfig";

export default function ChatInput({
  onSend,
  disabled,
  isLoading,
  placeholder,
}) {
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !isLoading) {
      onSend(message.trim());
      setMessage("");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 p-4 border-t bg-background"
    >
      <Textarea
        value={message}
        onChange={(e) =>
          setMessage(e.target.value.slice(0, MESSAGE_MAX_LENGTH))
        }
        onKeyPress={handleKeyPress}
        placeholder={
          disabled ? "Messaging disabled" : placeholder || "Type a message..."
        }
        disabled={disabled || isLoading}
        className="resize-none min-h-[44px] max-h-[120px]"
        rows={1}
      />
      <Button
        type="submit"
        size="icon"
        disabled={!message.trim() || disabled || isLoading}
        className="shrink-0"
      >
        {isLoading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <Send className="w-5 h-5" />
        )}
      </Button>
    </form>
  );
}
