import { useDashboardData } from "@/features/dashboard/hooks/useDashboardData";
import StatsRow from "@/features/dashboard/components/StatsRow";
import SosQueue from "@/features/dashboard/components/SosQueue";
import RecentActivity from "@/features/dashboard/components/RecentActivity";
import QuickActions from "@/features/dashboard/components/QuickActions";
import RegionSafetyMap from "@/features/dashboard/components/RegionSafetyMap";
import {
  StaggerContainer,
  StaggerItem,
} from "@/styles/animations/PageTransition";

/**
 * AdminDashboard
 *
 * Rendered inside AdminLayout at /admin (index).
 * Available to: admin, police
 *
 * All data from useDashboardData — which only calls REAL backend endpoints.
 */
export default function AdminDashboard() {
  const {
    stats,
    sosQueue,
    activeSosCount,
    statsLoading,
    sosLoading,
    acknowledgeSos,
    resolveSos,
    isAcknowledging,
    isResolving,
  } = useDashboardData();

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="mb-6">
        <h1 className="font-heading font-bold text-xl text-foreground">
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Overview of all operations
        </p>
      </div>

      <StaggerContainer className="flex flex-col gap-6" staggerDelay={0.08}>
        {/* Stats — places, hotels, jeeps, SOS */}
        <StaggerItem>
          <StatsRow
            stats={stats}
            sosCount={activeSosCount}
            isLoading={statsLoading}
          />
        </StaggerItem>

        {/* Quick actions */}
        <StaggerItem>
          <SectionHeader title="Quick Actions" />
          <QuickActions />
        </StaggerItem>

        {/* Region safety — reads real places per region */}
        <StaggerItem>
          <SectionHeader title="🗺️ Region Safety Status" />
          <RegionSafetyMap />
        </StaggerItem>

        {/* SOS queue — always visible, polled every 30s */}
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
