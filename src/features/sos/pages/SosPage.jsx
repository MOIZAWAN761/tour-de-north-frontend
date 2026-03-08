// src/features/sos/pages/SosPage.jsx

import { useNavigate } from "react-router-dom";
import { useSos } from "../hooks/useSos";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import SosCard from "../components/SosCard";
import PageTransition from "@/styles/animations/PageTransition";
import { Loader2, AlertCircle, ArrowLeft, Shield, Users } from "lucide-react";
import EmptyState from "@/components/shared/EmptyState";

export default function SosPage() {
  const navigate = useNavigate();

  const {
    sosList,
    pagination,
    filters,
    isLoading,
    isFetching,
    isError,
    error,
    handleStatusFilter,
  } = useSos();

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b">
          <div className="flex items-center gap-3 px-4 py-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/home")}
              className="shrink-0 rounded-full"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-heading font-bold">Emergency SOS</h1>
              <p className="text-xs text-muted-foreground">
                Send emergency alerts to police
              </p>
            </div>
          </div>

          {/* Tabs - Now inside sticky header */}
          <div className="px-4 pb-3">
            <Tabs value={filters.status} onValueChange={handleStatusFilter}>
              <TabsList className="w-full grid grid-cols-3 h-11 bg-muted/50 p-1">
                <TabsTrigger
                  value="active"
                  className="text-xs sm:text-sm data-[state=active]:bg-red-500 data-[state=active]:text-white"
                >
                  Active
                </TabsTrigger>
                <TabsTrigger
                  value="resolved"
                  className="text-xs sm:text-sm data-[state=active]:bg-green-500 data-[state=active]:text-white"
                >
                  History
                </TabsTrigger>
                <TabsTrigger
                  value="all"
                  className="text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-white"
                >
                  All
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        {/* Content Area */}
        <div className="px-4 py-4 pb-36">
          {/* Stats Summary (optional) */}
          {!isLoading && !isError && sosList.length > 0 && (
            <div className="flex items-center justify-between mb-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>{sosList.length} SOS alerts</span>
              </div>
              {filters.status === "active" && (
                <div className="flex items-center gap-1 text-amber-600">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  <span>Live updates</span>
                </div>
              )}
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                Loading your SOS history...
              </p>
            </div>
          )}

          {/* Error State */}
          {isError && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <p className="text-sm font-medium">Failed to load SOS list</p>
              <p className="text-xs text-muted-foreground text-center max-w-xs">
                {error?.data?.message ||
                  error?.message ||
                  "Unknown error occurred"}
              </p>
              <Button
                variant="outline"
                onClick={() => window.location.reload()}
                className="mt-2"
              >
                Try Again
              </Button>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !isError && sosList.length === 0 && (
            <EmptyState
              icon="🚨"
              title="No SOS Found"
              description={
                filters.status === "active"
                  ? "You have no active emergency alerts"
                  : filters.status === "resolved"
                    ? "No resolved SOS alerts yet"
                    : "You haven't created any SOS alerts"
              }
              action={
                <Button
                  onClick={() => navigate("/home/sos/create?type=self")}
                  className="mt-4 bg-red-600 hover:bg-red-700"
                >
                  Create New SOS
                </Button>
              }
            />
          )}

          {/* SOS Cards Grid */}
          {!isLoading && !isError && sosList.length > 0 && (
            <div className="space-y-4">
              {sosList.map((sos) => (
                <SosCard key={sos.id} sos={sos} />
              ))}
            </div>
          )}

          {/* Loading More Indicator */}
          {isFetching && !isLoading && (
            <div className="flex items-center justify-center py-6">
              <div className="flex items-center gap-2 px-4 py-2 bg-muted/50 rounded-full">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span className="text-xs text-muted-foreground">
                  Loading more...
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Fixed Bottom Action Buttons */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background via-background/95 to-transparent pointer-events-none">
          <div className="space-y-3 max-w-2xl mx-auto pointer-events-auto">
            {/* Primary SOS Button */}
            <Button
              onClick={() => navigate("/home/sos/create?type=self")}
              className="w-full h-16 text-lg font-heading font-bold bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 shadow-xl rounded-xl border-2 border-red-400/20"
            >
              <span className="text-3xl mr-3 animate-pulse">🚨</span>
              <span className="tracking-wide">SOS FOR MYSELF</span>
            </Button>

            {/* Secondary Button */}
            <Button
              onClick={() => navigate("/home/sos/create?type=other")}
              variant="outline"
              className="w-full h-12 text-sm font-medium border-2 bg-background/80 backdrop-blur-sm hover:bg-red-50 hover:border-red-300 hover:text-red-600 transition-all duration-200 rounded-xl"
            >
              <Users className="w-5 h-5 mr-2" />
              Report Emergency for Someone Else
            </Button>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
