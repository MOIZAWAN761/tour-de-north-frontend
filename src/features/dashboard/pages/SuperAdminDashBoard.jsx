import { useDashboardData } from "@/features/dashboard/hooks/useDashboardData";
import StatsRow from "@/features/dashboard/components/StatsRow";
import SosQueue from "@/features/dashboard/components/SosQueue";
import QuickActions from "@/features/dashboard/components/QuickActions";
import RegionSafetyMap from "@/features/dashboard/components/RegionSafetyMap";
import Skeleton from "@/components/shared/Skeleton";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/styles/animations/PageTransition";
import { cn } from "@/lib/utils";

/**
 * SuperadminDashboard
 *
 * Rendered at /superadmin (index).
 * Adds user overview stats on top of AdminDashboard content.
 *
 * User counts come from:
 *   GET /api/police/profiles?limit=1       → pagination.total (all users)
 *   GET /api/police/profiles?role=admin&limit=1
 *   GET /api/police/profiles?role=police&limit=1
 */
export default function SuperadminDashboard() {
  const {
    stats,
    sosQueue,
    superadminStats,
    activeSosCount,
    statsLoading,
    sosLoading,
    superStatsLoading,
    acknowledgeSos,
    resolveSos,
    isAcknowledging,
    isResolving,
  } = useDashboardData();

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="mb-6">
        <h1 className="font-heading font-bold text-xl text-foreground">
          Superadmin Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Full system overview
        </p>
      </div>

      <StaggerContainer className="flex flex-col gap-6" staggerDelay={0.08}>
        {/* Main stats */}
        <StaggerItem>
          <StatsRow
            stats={stats}
            sosCount={activeSosCount}
            isLoading={statsLoading}
          />
        </StaggerItem>

        {/* User stats — superadmin only */}
        <StaggerItem>
          <SectionHeader title="👥 User Overview" />
          <UserStatsRow stats={superadminStats} isLoading={superStatsLoading} />
        </StaggerItem>

        {/* Quick actions */}
        <StaggerItem>
          <SectionHeader title="Quick Actions" />
          <QuickActions />
        </StaggerItem>

        {/* Region safety */}
        <StaggerItem>
          <SectionHeader title="🗺️ Region Safety Status" />
          <RegionSafetyMap />
        </StaggerItem>

        {/* SOS queue */}
        <StaggerItem>
          <SectionHeader
            title="🆘 Active SOS Alerts"
            badge={activeSosCount > 0 ? activeSosCount : null}
          />
          <div className="bg-card border border-border rounded-xl p-3">
            <SosQueue
              sosQueue={sosQueue}
              isLoading={sosLoading}
              onAcknowledge={acknowledgeSos}
              onResolve={resolveSos}
              isAcknowledging={isAcknowledging}
              isResolving={isResolving}
            />
          </div>
        </StaggerItem>
      </StaggerContainer>
    </div>
  );
}

// ── User stats row ────────────────────────────────────────────────────────────
const USER_STAT_CARDS = [
  {
    key: "totalUsers",
    label: "Total Users",
    icon: "👤",
    color: "text-primary",
    bg: "bg-primary/8",
  },
  {
    key: "adminCount",
    label: "Admins",
    icon: "🛡️",
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-950/40",
  },
  {
    key: "policeCount",
    label: "Police",
    icon: "🚔",
    color: "text-teal-600 dark:text-teal-400",
    bg: "bg-teal-50 dark:bg-teal-950/40",
  },
];

function UserStatsRow({ stats, isLoading }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-4">
            <Skeleton variant="avatar" className="w-10 h-10 rounded-xl mb-3" />
            <Skeleton variant="title" className="mb-2" />
            <Skeleton variant="text" className="w-16" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <FadeIn>
      <div className="grid grid-cols-3 gap-3">
        {USER_STAT_CARDS.map((card) => (
          <div
            key={card.key}
            className="bg-card border border-border rounded-xl p-4"
          >
            <div
              className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3",
                card.bg,
              )}
            >
              {card.icon}
            </div>
            <p
              className={cn(
                "font-heading font-bold text-2xl leading-none mb-1",
                card.color,
              )}
            >
              {stats?.[card.key] ?? 0}
            </p>
            <p className="text-xs text-muted-foreground font-medium">
              {card.label}
            </p>
          </div>
        ))}
      </div>
    </FadeIn>
  );
}

function SectionHeader({ title, badge }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <h2 className="font-heading font-bold text-[15px] text-foreground tracking-tight">
        {title}
      </h2>
      {badge && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[10px] font-bold text-white">
          {badge}
        </span>
      )}
    </div>
  );
}
