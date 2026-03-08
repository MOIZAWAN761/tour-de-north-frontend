// src/features/notifications/pages/NotificationsPage.jsx

import { useState } from "react";
import {
  useGetMyNotificationsQuery,
  useMarkAllNotificationsAsReadMutation,
} from "@/store/api/notificationApi";
import PageTransition from "@/styles/animations/PageTransition";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import NotificationCard from "../components/NotificationCard";
import EmptyState from "@/components/shared/EmptyState";
import { toast } from "sonner";
import { Bell, Loader2, AlertCircle, CheckCheck } from "lucide-react";

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState("all");

  const { data, isLoading, error } = useGetMyNotificationsQuery({
    category: activeTab,
    page: 1,
    limit: 50,
  });

  const [markAllAsRead, { isLoading: isMarkingRead }] =
    useMarkAllNotificationsAsReadMutation();

  // ✅ Backend returns array directly under `data`
  const notifications = data?.data || [];
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead({ category: activeTab }).unwrap();
      toast.success("All notifications marked as read");
    } catch (error) {
      toast.error("Failed to mark notifications as read");
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen pb-6">
        {/* Header */}
        <div className="px-4 py-6 border-b">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-heading font-bold">
                  Notifications
                </h1>
                {unreadCount > 0 && (
                  <p className="text-sm text-muted-foreground">
                    {unreadCount} unread
                  </p>
                )}
              </div>
            </div>

            {unreadCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleMarkAllRead}
                disabled={isMarkingRead}
              >
                {isMarkingRead ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <CheckCheck className="w-4 h-4 mr-2" />
                    Mark all read
                  </>
                )}
              </Button>
            )}
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full">
              <TabsTrigger value="all" className="flex-1">
                All
              </TabsTrigger>
              <TabsTrigger value="sos" className="flex-1">
                SOS
              </TabsTrigger>
              <TabsTrigger value="traffic" className="flex-1">
                Traffic
              </TabsTrigger>
              <TabsTrigger value="weather" className="flex-1">
                Weather
              </TabsTrigger>
            </TabsList>
          </Tabs>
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
                Failed to load notifications
              </p>
            </div>
          )}

          {!isLoading && !error && notifications.length === 0 && (
            <EmptyState
              icon="🔔"
              title="No Notifications"
              description={
                activeTab === "all"
                  ? "You have no notifications yet"
                  : `No ${activeTab} notifications`
              }
            />
          )}

          {!isLoading && !error && notifications.length > 0 && (
            <div className="space-y-3">
              {notifications.map((notification) => (
                <NotificationCard
                  key={notification.id}
                  notification={notification}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
