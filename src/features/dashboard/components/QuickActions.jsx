import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import {
  StaggerContainer,
  StaggerItem,
} from "@/styles/animations/PageTransition";
import { cn } from "@/lib/utils";
import { MapPin, Hotel, Truck, Search, Bell, Users } from "lucide-react";

/**
 * QuickActions
 *
 * Grid of shortcut buttons for frequent admin tasks.
 * Visible actions filtered by permissions.
 *
 * No props needed — uses permissions and navigate internally.
 */

const ACTIONS = [
  {
    label: "Add Place",
    icon: MapPin,
    path: "/admin/places/new",
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-950/40",
    border: "hover:border-blue-300 dark:hover:border-blue-700",
    permission: "canCreate",
  },
  {
    label: "Add Hotel",
    icon: Hotel,
    path: "/admin/hotels/new",
    color: "text-primary",
    bg: "bg-primary/8",
    border: "hover:border-primary/40",
    permission: "canCreate",
  },
  {
    label: "Add Jeep",
    icon: Truck,
    path: "/admin/jeeps/new",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-950/40",
    border: "hover:border-amber-300 dark:hover:border-amber-700",
    permission: "canCreate",
  },
  {
    label: "Lost & Found",
    icon: Search,
    path: "/admin/lost-found",
    color: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-50 dark:bg-purple-950/40",
    border: "hover:border-purple-300 dark:hover:border-purple-700",
    permission: null, // always visible
  },
  {
    label: "Notifications",
    icon: Bell,
    path: "/admin/notifications",
    color: "text-teal-600 dark:text-teal-400",
    bg: "bg-teal-50 dark:bg-teal-950/40",
    border: "hover:border-teal-300 dark:hover:border-teal-700",
    permission: "canBroadcast",
  },
  {
    label: "Users",
    icon: Users,
    path: "/admin/users",
    color: "text-pink-600 dark:text-pink-400",
    bg: "bg-pink-50 dark:bg-pink-950/40",
    border: "hover:border-pink-300 dark:hover:border-pink-700",
    permission: "canManageUsers",
  },
];

export default function QuickActions() {
  const navigate = useNavigate();
  const permissions = usePermissions();

  const visible = ACTIONS.filter(
    (a) => !a.permission || permissions[a.permission],
  );

  return (
    <StaggerContainer
      className="grid grid-cols-3 sm:grid-cols-6 gap-2"
      staggerDelay={0.05}
    >
      {visible.map((action) => {
        const Icon = action.icon;
        return (
          <StaggerItem key={action.label}>
            <button
              onClick={() => navigate(action.path)}
              className={cn(
                "w-full flex flex-col items-center gap-2 pt-3 pb-2.5 px-2",
                "bg-card border border-border rounded-xl",
                "transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm cursor-pointer",
                action.border,
              )}
            >
              <div
                className={cn(
                  "w-9 h-9 rounded-lg flex items-center justify-center",
                  action.bg,
                )}
              >
                <Icon className={cn("h-4 w-4", action.color)} />
              </div>
              <span className="text-[11px] font-semibold text-foreground text-center leading-tight">
                {action.label}
              </span>
            </button>
          </StaggerItem>
        );
      })}
    </StaggerContainer>
  );
}
