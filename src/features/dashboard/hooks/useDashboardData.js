import {
  useGetSosQueueQuery,
  useAcknowledgeSosMutation,
  useResolveSosMutation,
  useGetSosAnalyticsQuery,
  useGetPlacesCountQuery,
  useGetHotelsCountQuery,
  useGetJeepsCountQuery,
  useGetLostFoundStatsQuery,
  useGetUsersCountQuery,
  useGetAdminCountQuery,
  useGetPoliceCountQuery,
} from "@/store/api/dashboardApi";
import { usePermissions } from "@/hooks/usePermissions";

/**
 * useDashboardData
 *
 * Active SOS = not resolved, not cancelled.
 * Backend valid statuses: responding | resolved | cancelled
 * New unacknowledged SOS have no status field → include them.
 */

const INACTIVE_STATUSES = new Set(["resolved", "cancelled"]);

export function useDashboardData() {
  const { isSuperadmin, isAdminPanel } = usePermissions();

  // ── SOS — fetch all, filter active client-side ──────────────────
  const sosQueueResult = useGetSosQueueQuery();
  const allSos = sosQueueResult.data?.data ?? [];
  const sosQueue = allSos.filter((s) => !INACTIVE_STATUSES.has(s.status));
  const activeSosCount = sosQueue.length;

  // ── Content counts ──────────────────────────────────────────────
  // These call /police/* routes. If backend 403s (role mismatch),
  // baseApi now handles silently — counts just show 0 instead of crash.
  const placesResult = useGetPlacesCountQuery();
  const hotelsResult = useGetHotelsCountQuery();
  const jeepsResult = useGetJeepsCountQuery();

  const totalPlaces = placesResult.data?.pagination?.total ?? 0;
  const totalHotels = hotelsResult.data?.pagination?.total ?? 0;
  const totalJeeps = jeepsResult.data?.pagination?.total ?? 0;

  // ── Lost & Found stats ──────────────────────────────────────────
  const lostFoundResult = useGetLostFoundStatsQuery();

  // ── Superadmin-only ─────────────────────────────────────────────
  const usersResult = useGetUsersCountQuery(undefined, { skip: !isSuperadmin });
  const adminResult = useGetAdminCountQuery(undefined, { skip: !isSuperadmin });
  const policeResult = useGetPoliceCountQuery(undefined, {
    skip: !isSuperadmin,
  });
  const analyticsResult = useGetSosAnalyticsQuery(undefined, {
    skip: !isSuperadmin,
  });

  const totalUsers = usersResult.data?.pagination?.total ?? 0;
  const adminCount = adminResult.data?.pagination?.total ?? 0;
  const policeCount = policeResult.data?.pagination?.total ?? 0;

  // ── Mutations ────────────────────────────────────────────────────
  const [acknowledgeSos, acknowledgeState] = useAcknowledgeSosMutation();
  const [resolveSos, resolveState] = useResolveSosMutation();

  return {
    sosQueue,
    activeSosCount,

    stats: { totalPlaces, totalHotels, totalJeeps },

    lostFoundStats: lostFoundResult.data?.data ?? null,
    sosAnalytics: analyticsResult.data?.data ?? null,

    superadminStats: isSuperadmin
      ? { totalUsers, adminCount, policeCount }
      : null,

    // Loading flags
    sosLoading: sosQueueResult.isLoading,
    statsLoading:
      placesResult.isLoading || hotelsResult.isLoading || jeepsResult.isLoading,
    lostFoundLoading: lostFoundResult.isLoading,
    superStatsLoading: usersResult.isLoading,
    isLoading: sosQueueResult.isLoading || placesResult.isLoading,

    // Mutations
    acknowledgeSos,
    resolveSos,
    isAcknowledging: acknowledgeState.isLoading,
    isResolving: resolveState.isLoading,
  };
}
