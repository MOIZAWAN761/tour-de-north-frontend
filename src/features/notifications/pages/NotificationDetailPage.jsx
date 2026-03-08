// src/features/notifications/pages/NotificationDetailPage.jsx

import { useParams, useNavigate } from "react-router-dom";
import { useGetNotificationByIdQuery } from "@/store/api/notificationApi";
import PageTransition from "@/styles/animations/PageTransition";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowLeft,
  Bell,
  MapPin,
  Phone,
  User,
  Calendar,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function NotificationDetailPage() {
  const { notificationId } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, isError } =
    useGetNotificationByIdQuery(notificationId);

  const notification = data?.data;

  if (isLoading) {
    return (
      <PageTransition>
        <div className="min-h-screen p-4 max-w-2xl mx-auto">
          <Skeleton className="h-8 w-24 mb-6" />
          <Skeleton className="h-10 w-full mb-4" />
          <Skeleton className="h-32 w-full mb-4" />
          <Skeleton className="h-6 w-1/2" />
        </div>
      </PageTransition>
    );
  }

  if (isError || !notification) {
    return (
      <PageTransition>
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
          <AlertCircle className="w-12 h-12 text-red-500 mb-3" />
          <p className="text-sm text-muted-foreground">
            Notification not found
          </p>
          <Button
            onClick={() => navigate(-1)}
            variant="outline"
            className="mt-3"
          >
            Go Back
          </Button>
        </div>
      </PageTransition>
    );
  }

  const getCategoryColor = (category) => {
    const colors = {
      sos: "bg-red-100 text-red-700",
      traffic: "bg-orange-100 text-orange-700",
      weather: "bg-blue-100 text-blue-700",
      guideline: "bg-purple-100 text-purple-700",
      system: "bg-gray-100 text-gray-700",
    };
    return colors[notification.category] || "bg-muted text-muted-foreground";
  };

  const handleSosClick = () => {
    if (notification.sosId) {
      navigate(`/home/sos/${notification.sosId}`);
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen p-4 max-w-2xl mx-auto">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm text-muted hover:text-theme mb-5 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Back
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Bell className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-heading font-bold">
              Notification Details
            </h1>
            <p className="text-sm text-muted-foreground">
              Received{" "}
              {formatDistanceToNow(new Date(notification.createdAt), {
                addSuffix: true,
              })}
            </p>
          </div>
        </div>

        {/* Main Card */}
        <Card className="mb-4">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold">
                {notification.title}
              </CardTitle>
              <Badge
                className={cn(
                  "capitalize",
                  getCategoryColor(notification.category),
                )}
              >
                {notification.category}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Body */}
            <div className="bg-muted/20 p-4 rounded-lg">
              <p className="text-sm whitespace-pre-wrap">{notification.body}</p>
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-muted/30 rounded-lg p-3">
                <span className="text-xs text-muted-foreground block mb-1">
                  Type
                </span>
                <span className="font-medium capitalize">
                  {notification.type}
                </span>
              </div>
              <div className="bg-muted/30 rounded-lg p-3">
                <span className="text-xs text-muted-foreground block mb-1">
                  Priority
                </span>
                <span
                  className={cn(
                    "font-medium capitalize",
                    notification.priority === "urgent" && "text-red-500",
                    notification.priority === "high" && "text-orange-500",
                    notification.priority === "normal" && "text-green-500",
                  )}
                >
                  {notification.priority}
                </span>
              </div>
            </div>

            {/* Read status */}
            <div className="flex items-center gap-2 text-sm">
              <div
                className={cn(
                  "w-2 h-2 rounded-full",
                  notification.isRead ? "bg-green-500" : "bg-yellow-500",
                )}
              />
              <span>{notification.isRead ? "Read" : "Unread"}</span>
              {notification.readAt && (
                <span className="text-xs text-muted-foreground">
                  at {new Date(notification.readAt).toLocaleString()}
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* SOS Link if exists */}
        {notification.sosId && (
          <Card
            className="border-primary/20 bg-primary/5 cursor-pointer hover:bg-primary/10 transition-colors"
            onClick={handleSosClick}
          >
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                  <span className="text-lg">🚨</span>
                </div>
                <div>
                  <p className="font-medium">
                    Related SOS #{notification.sosId}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Click to view SOS details
                  </p>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 rotate-180 text-muted-foreground" />
            </CardContent>
          </Card>
        )}

        {/* Data payload if any (for debugging or extra info) */}
        {notification.data && Object.keys(notification.data).length > 0 && (
          <Card className="mt-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Additional Data</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-xs bg-muted/30 p-3 rounded-lg overflow-auto">
                {JSON.stringify(notification.data, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}
      </div>
    </PageTransition>
  );
}
