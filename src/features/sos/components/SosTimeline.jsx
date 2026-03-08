// src/features/sos/components/SosTimeline.jsx

import { Check, Clock, AlertCircle, Truck, CheckCircle2 } from "lucide-react";
import { formatSOSTime } from "@/utils/date";
import { cn } from "@/lib/utils";

const TIMELINE_STEPS = [
  {
    status: "created",
    label: "SOS Created",
    icon: AlertCircle,
    iconColor: "text-red-500",
    bgColor: "bg-red-100",
  },
  {
    status: "acknowledged",
    label: "Acknowledged",
    icon: Check,
    iconColor: "text-yellow-500",
    bgColor: "bg-yellow-100",
  },
  {
    status: "responding",
    label: "Responding",
    icon: Truck,
    iconColor: "text-blue-500",
    bgColor: "bg-blue-100",
  },
  {
    status: "resolved",
    label: "Resolved",
    icon: CheckCircle2,
    iconColor: "text-green-500",
    bgColor: "bg-green-100",
  },
];

export default function SosTimeline({ timestamps }) {
  const created = timestamps?.created
    ? formatSOSTime(timestamps.created)
    : null;
  const acknowledged = timestamps?.acknowledged
    ? formatSOSTime(timestamps.acknowledged)
    : null;
  const responded = timestamps?.responded
    ? formatSOSTime(timestamps.responded)
    : null;
  const resolved = timestamps?.resolved
    ? formatSOSTime(timestamps.resolved)
    : null;

  const getTimestamp = (status) => {
    switch (status) {
      case "created":
        return created;
      case "acknowledged":
        return acknowledged;
      case "responding":
        return responded;
      case "resolved":
        return resolved;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-3">
      {TIMELINE_STEPS.map((step, index) => {
        const timestamp = getTimestamp(step.status);
        const isCompleted = !!timestamp;
        const Icon = step.icon;
        const isLast = index === TIMELINE_STEPS.length - 1;

        return (
          <div key={step.status} className="flex gap-3">
            {/* Icon with connector */}
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10",
                  isCompleted ? step.bgColor : "bg-gray-100",
                )}
              >
                <Icon
                  className={cn(
                    "w-4 h-4",
                    isCompleted ? step.iconColor : "text-gray-400",
                  )}
                />
              </div>
              {!isLast && (
                <div
                  className={cn(
                    "w-0.5 h-8 mt-1",
                    isCompleted ? "bg-green-200" : "bg-gray-200",
                  )}
                />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 pb-3">
              <div className="flex items-center justify-between">
                <p
                  className={cn(
                    "font-medium",
                    isCompleted ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {step.label}
                </p>
                {isCompleted && (
                  <span className="text-[10px] font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                    Completed
                  </span>
                )}
              </div>
              {timestamp ? (
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                  <Clock className="w-3 h-3" />
                  <span title={timestamp.absolute}>{timestamp.relative}</span>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground/60 mt-0.5 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Pending...
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
