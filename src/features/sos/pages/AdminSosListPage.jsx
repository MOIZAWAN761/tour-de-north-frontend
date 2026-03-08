// src/features/sos/pages/admin/AdminSosListPage.jsx

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useAdminSos } from "../hooks/useAdminSos";
import { usePermissions } from "@/hooks/usePermissions";
import PageTransition from "@/styles/animations/PageTransition";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import SosStatusBadge from "../components/SosStatusBadge";
import { EMERGENCY_TYPES } from "../config/sosConfig";
import { formatSOSTime } from "@/utils/date";
import { Loader2, AlertCircle, MapPin, User } from "lucide-react";
import EmptyState from "@/components/shared/EmptyState";
import { cn } from "@/lib/utils";

export default function AdminSosListPage() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { isSuperadmin } = usePermissions();
  

  

  const [activeTab, setActiveTab] = useState("active");

  // Build filter based on tab and role
  const getFilters = () => {
    const base = { page: 1, limit: 20 };
    if (activeTab === "active") {
      return { ...base, status: "active" };
    } else if (activeTab === "myHistory") {
      // Admin's own history (resolved/cancelled)
      return {
        ...base,
        status: "resolved", // or include cancelled if needed
        acknowledgedBy: user?.id,
      };
    } else if (activeTab === "allHistory" && isSuperadmin) {
      // Superadmin sees all resolved/cancelled
      return { ...base, status: "resolved" };
    }
    return base;
  };

  const {
    sosList,
    pagination,
    isLoading,
    isFetching,
    isError,
    error,
    setFilter,
    handlePage,
  } = useAdminSos(getFilters());

  // Update filters when tab changes
  useEffect(() => {
    const newFilters = getFilters();
    Object.entries(newFilters).forEach(([key, value]) => {
      setFilter(key, value);
    });
  }, [activeTab, user?.id, isSuperadmin]);

  const handleSosClick = (sosId) => {
    navigate(`/admin/sos/${sosId}`);
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-background p-4">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-heading font-bold">SOS Management</h1>
          <p className="text-sm text-muted-foreground">
            {isSuperadmin ? "All SOS alerts" : "Your SOS queue"}
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="w-full grid grid-cols-3 h-11 bg-muted/50 p-1">
            <TabsTrigger value="active" className="text-xs sm:text-sm">
              Active
            </TabsTrigger>
            {!isSuperadmin && (
              <TabsTrigger value="myHistory" className="text-xs sm:text-sm">
                My History
              </TabsTrigger>
            )}
            {isSuperadmin && (
              <TabsTrigger value="allHistory" className="text-xs sm:text-sm">
                All History
              </TabsTrigger>
            )}
          </TabsList>
        </Tabs>

        {/* Content */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center py-12 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mb-3" />
            <p className="text-sm text-muted-foreground">Failed to load SOS</p>
            <p className="text-xs text-red-600">{error?.data?.message}</p>
          </div>
        ) : sosList.length === 0 ? (
          <EmptyState
            icon="🚨"
            title="No SOS Found"
            description={
              activeTab === "active"
                ? "No active SOS alerts"
                : "No history available"
            }
          />
        ) : (
          <div className="space-y-3">
            {sosList.map((sos) => {
              const Icon = EMERGENCY_TYPES[sos.emergencyType]?.icon;

              return (
                <Card
                  key={sos.id}
                  className="hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => handleSosClick(sos.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">🚨</span>
                        <div>
                          <h3 className="font-semibold">SOS #{sos.id}</h3>
                          <p className="text-xs text-muted-foreground">
                            {formatSOSTime(sos.createdAt)?.relative}
                          </p>
                        </div>
                      </div>
                      <SosStatusBadge status={sos.status} />
                    </div>

                    {Icon && (
                      <div className="flex items-center gap-2 mb-2 text-sm">
                        <Icon className="w-4 h-4" />
                        <span>{EMERGENCY_TYPES[sos.emergencyType]?.label}</span>
                      </div>
                    )}

                    <div className="flex items-start gap-2 text-sm text-muted-foreground">
                      <User className="w-4 h-4 mt-0.5 shrink-0" />
                      <span className="line-clamp-1">{sos.userName}</span>
                    </div>

                    {sos.location?.address && (
                      <div className="flex items-start gap-2 text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                        <span className="line-clamp-1">
                          {sos.location.address}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            <button
              onClick={() => handlePage(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Prev
            </button>
            <span className="px-3 py-1">
              {pagination.page} / {pagination.totalPages}
            </span>
            <button
              onClick={() => handlePage(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
