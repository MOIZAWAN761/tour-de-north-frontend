// src/features/notifications/components/NotificationCard.jsx

import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import {
  Bell,
  MessageCircle,
  AlertCircle,
  Info,
  CloudRain,
  Car,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  NOTIFICATION_CATEGORY_ICONS,
  NOTIFICATION_CATEGORY_COLORS,
} from "../config/notificationConfig";

const getCategoryIcon = (category) => {
  const icons = {
    sos: AlertCircle,
    traffic: Car,
    weather: CloudRain,
    guideline: FileText,
    system: Info,
  };
  return icons[category] || Bell;
};

export default function NotificationCard({ notification, onClick }) {
  const Icon = getCategoryIcon(notification.category);
  const isUnread = !notification.isRead;

  const getNavigationPath = () => {
    if (notification.sosId) {
      if (notification.type === "message") {
        return `/home/messages/${notification.sosId}`;
      }
      return `/home/sos/${notification.sosId}`;
    }
    return `/home/notifications/${notification.id}`;
  };

  const content = (
    <Card
      className={cn(
        "hover:shadow-md transition-shadow cursor-pointer",
        isUnread && "bg-primary/5 border-l-4 border-l-primary",
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div
            className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
              isUnread ? "bg-primary/20" : "bg-muted",
            )}
          >
            <Icon
              className={cn(
                "w-5 h-5",
                isUnread ? "text-primary" : "text-muted-foreground",
              )}
            />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3
                className={cn(
                  "text-sm font-semibold",
                  isUnread ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {notification.title}
              </h3>
              {isUnread && (
                <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1" />
              )}
            </div>

            <p
              className={cn(
                "text-sm line-clamp-2 mb-2",
                isUnread ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {notification.body}
            </p>

            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" className="text-xs">
                {notification.category}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(notification.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (onClick) {
    return <div onClick={onClick}>{content}</div>;
  }

  return <Link to={getNavigationPath()}>{content}</Link>;
}
