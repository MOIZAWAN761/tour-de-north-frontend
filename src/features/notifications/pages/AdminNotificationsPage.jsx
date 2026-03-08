// src/features/notifications/pages/AdminNotificationsPage.jsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import { useAdminNotifications } from "../hooks/useAdminNotifications";
import PageTransition from "@/styles/animations/PageTransition";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import NotificationCard from "../components/NotificationCard";
import EmptyState from "@/components/shared/EmptyState";
import { toast } from "sonner";
import { Bell, Loader2, AlertCircle, Megaphone } from "lucide-react";

export default function AdminNotificationsPage() {
  const navigate = useNavigate();
  const { isSuperadmin } = usePermissions();
  const [activeTab, setActiveTab] = useState("all");

  const { notifications, isLoading, isError, error } = useAdminNotifications({
    category: activeTab,
    page: 1,
    limit: 50,
  });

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
                <p className="text-sm text-muted-foreground">
                  {notifications.length} total
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const path = isSuperadmin
                  ? "/superadmin/broadcast"
                  : "/admin/broadcast";
                navigate(path);
              }}
            >
              <Megaphone className="w-4 h-4 mr-2" />
              New Broadcast
            </Button>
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

          {isError && (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <AlertCircle className="w-12 h-12 text-red-500" />
              <p className="text-sm text-muted-foreground">
                Failed to load notifications
              </p>
            </div>
          )}

          {!isLoading && !isError && notifications.length === 0 && (
            <EmptyState
              icon="🔔"
              title="No Notifications"
              description={
                activeTab === "all"
                  ? "No notifications found"
                  : `No ${activeTab} notifications`
              }
            />
          )}

          {!isLoading && !isError && notifications.length > 0 && (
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
