// src/features/sos/components/SosCard.jsx

import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import SosStatusBadge from "./SosStatusBadge";
import { formatSOSTime } from "@/utils/date";
import { MapPin, Clock, User, AlertCircle, MessageCircle } from "lucide-react";
import { EMERGENCY_TYPES } from "../config/sosConfig";
import { cn } from "@/lib/utils";

export default function SosCard({ sos }) {
  const emergencyType = sos.emergencyType
    ? EMERGENCY_TYPES[sos.emergencyType]
    : null;
  const EmergencyIcon = emergencyType?.icon;
  const timeAgo = formatSOSTime(sos.createdAt);

  // Status color for border accent
  const statusColors = {
    created: "border-l-red-500",
    acknowledged: "border-l-yellow-500",
    responding: "border-l-blue-500",
    resolved: "border-l-green-500",
    cancelled: "border-l-gray-500",
  };

  return (
    <Link to={`/home/sos/${sos.id}`} className="block">
      <Card
        className={cn(
          "relative overflow-hidden transition-all duration-200",
          "hover:shadow-lg hover:-translate-y-0.5",
          "border-l-4",
          statusColors[sos.status] || "border-l-gray-500",
        )}
      >
        <CardContent className="p-0">
          {/* Header with ID and Status */}
          <div className="flex items-center justify-between p-4 pb-2">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <span className="text-xl">🚨</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-base">SOS #{sos.id}</h3>
                  <SosStatusBadge status={sos.status} />
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                  <Clock className="w-3 h-3" />
                  <span title={timeAgo?.absolute}>
                    {timeAgo?.relative || "Unknown time"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Emergency Type - if exists */}
          {emergencyType && (
            <div className="mx-4 mb-2">
              <div className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 px-3 py-1 rounded-full text-sm">
                <EmergencyIcon className="w-4 h-4" />
                <span className="font-medium">{emergencyType.label}</span>
              </div>
            </div>
          )}

          {/* Location - always show if available */}
          {sos.location?.address && (
            <div className="mx-4 mb-2 flex items-start gap-2">
              <MapPin className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground line-clamp-1 flex-1">
                {sos.location.address}
              </p>
            </div>
          )}

          {/* Quick Note - if exists */}
          {sos.quickNote && (
            <div className="mx-4 mb-3 bg-muted/30 p-3 rounded-lg">
              <p className="text-sm italic text-muted-foreground">
                "{sos.quickNote}"
              </p>
            </div>
          )}

          {/* Footer with Officer and Message Count */}
          <div className="flex items-center justify-between border-t border-border/50 px-4 py-3 bg-muted/5">
            <div className="flex items-center gap-3">
              {sos.acknowledgedBy ? (
                <div className="flex items-center gap-1.5 text-sm">
                  <User className="w-4 h-4 text-primary" />
                  <span className="font-medium text-primary">
                    {sos.acknowledgedBy.name}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-sm text-amber-600">
                  <AlertCircle className="w-4 h-4" />
                  <span>Waiting for response</span>
                </div>
              )}
            </div>

            {sos.unreadMessageCount > 0 && (
              <div className="flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                  {sos.unreadMessageCount} new
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
