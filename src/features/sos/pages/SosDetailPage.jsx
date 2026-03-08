// src/features/sos/pages/SosDetailPage.jsx

import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSosDetail } from "../hooks/useSos";
import PageTransition from "@/styles/animations/PageTransition";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogOverlay,
} from "@/components/ui/dialog";
import SosStatusBadge from "../components/SosStatusBadge";
import SosTimeline from "../components/SosTimeline";
import MessageButton from "@/features/messaging/components/MessageButton";
import EmergencyDetailsFormSimple from "../components/EmergencyDetailsForm";
import { EMERGENCY_TYPES, INJURY_LEVELS } from "../config/sosConfig";
import { formatSOSTime, debugTimestamp } from "@/utils/date";
import {
  ChevronLeft,
  MapPin,
  Clock,
  User,
  Phone,
  AlertCircle,
  FileText,
  Users,
  Heart,
  Loader2,
  ExternalLink,
  CheckCircle2,
  XCircle,
} from "lucide-react";

export default function SosDetailPage() {
  const { sosId } = useParams();
  const navigate = useNavigate();
  const [showContextDialog, setShowContextDialog] = useState(false);

  const {
    sos,
    isLoading,
    isError,
    error,
    isUpdatingContext,
    handleUpdateContext,
  } = useSosDetail(sosId);

  // Debug timestamps
  if (sos?.timestamps?.created) {
    console.log("Timestamp debug:", debugTimestamp(sos.timestamps.created));
  }

  // Format timestamps using our utility - only declare once!
  const createdTime = sos?.timestamps?.created
    ? formatSOSTime(sos.timestamps.created)
    : null;
  const acknowledgedTime = sos?.timestamps?.acknowledged
    ? formatSOSTime(sos.timestamps.acknowledged)
    : null;
  const respondedTime = sos?.timestamps?.responded
    ? formatSOSTime(sos.timestamps.responded)
    : null;
  const resolvedTime = sos?.timestamps?.resolved
    ? formatSOSTime(sos.timestamps.resolved)
    : null;

  const onUpdateContext = async (formData) => {
    await handleUpdateContext(formData);
    setShowContextDialog(false);
  };

  if (isLoading) {
    return (
      <PageTransition>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </PageTransition>
    );
  }

  if (isError || !sos) {
    return (
      <PageTransition>
        <div className="min-h-screen flex flex-col items-center justify-center gap-3 p-4">
          <AlertCircle className="w-12 h-12 text-red-500" />
          <p className="text-sm text-muted-foreground">SOS not found</p>
          <Button onClick={() => navigate("/home/sos")} variant="outline">
            Back to SOS List
          </Button>
        </div>
      </PageTransition>
    );
  }

  const emergencyType = sos.emergency?.type
    ? EMERGENCY_TYPES[sos.emergency.type]
    : null;
  const EmergencyIcon = emergencyType?.icon;

  const injuryLevel = sos.emergency?.userInjured
    ? INJURY_LEVELS[sos.emergency.userInjured]
    : null;

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center gap-3 px-4 py-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/home/sos")}
                className="shrink-0"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <div className="flex-1 min-w-0">
                <h1 className="text-lg font-heading font-bold truncate">
                  SOS #{sos.id}
                </h1>
                <p className="text-xs text-muted-foreground">
                  {createdTime?.relative || "Just now"}
                </p>
              </div>
              <SosStatusBadge status={sos.status} />
            </div>
          </div>
        </div>

        {/* Main Content - Centered on desktop */}
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
          {/* Status Card */}
          <Card className="border-l-4 border-l-red-500">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                  <span className="text-2xl">🚨</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-base">Emergency Alert</h3>
                  <p className="text-sm text-muted-foreground capitalize">
                    Status: {sos.status}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                    <Clock className="w-3 h-3" />
                    <span title={createdTime?.absolute}>
                      {createdTime?.relative || "Just now"}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location Card */}
          {sos.location && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  Location
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {sos.location.address && (
                  <p className="text-sm">{sos.location.address}</p>
                )}
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
                  <div>
                    <span className="block font-medium">Latitude</span>
                    <span className="font-mono">
                      {sos.location.latitude.toFixed(6)}
                    </span>
                  </div>
                  <div>
                    <span className="block font-medium">Longitude</span>
                    <span className="font-mono">
                      {sos.location.longitude.toFixed(6)}
                    </span>
                  </div>
                  {sos.location.accuracy && (
                    <div className="col-span-2">
                      <span className="block font-medium">Accuracy</span>
                      <span>±{Math.round(sos.location.accuracy)} meters</span>
                    </div>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() =>
                    window.open(
                      `https://maps.google.com/?q=${sos.location.latitude},${sos.location.longitude}`,
                      "_blank",
                    )
                  }
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open in Maps
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Emergency Details Card */}
          <Card>
            <CardHeader className="pb-2 flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-primary" />
                Emergency Details
              </CardTitle>
              {sos.status === "created" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowContextDialog(true)}
                  className="h-8"
                >
                  {sos.emergency?.type ? "Edit" : "Add Details"}
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {emergencyType ? (
                <div className="space-y-4">
                  {/* Emergency Type */}
                  <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                    {EmergencyIcon && (
                      <EmergencyIcon className="w-5 h-5 text-primary" />
                    )}
                    <div>
                      <p className="font-medium">{emergencyType.label}</p>
                      <p className="text-xs text-muted-foreground">
                        Emergency Type
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  {sos.emergency.note && (
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">
                        Description
                      </p>
                      <p className="text-sm bg-muted/20 rounded-lg p-3">
                        {sos.emergency.note}
                      </p>
                    </div>
                  )}

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    {sos.emergency.casualties && (
                      <div className="bg-muted/30 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <span className="text-xs font-medium text-muted-foreground">
                            Affected
                          </span>
                        </div>
                        <p className="font-semibold">
                          {sos.emergency.casualties}{" "}
                          {sos.emergency.casualties === 1 ? "person" : "people"}
                        </p>
                      </div>
                    )}

                    {injuryLevel && (
                      <div className="bg-muted/30 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <Heart className="w-4 h-4 text-muted-foreground" />
                          <span className="text-xs font-medium text-muted-foreground">
                            Injury
                          </span>
                        </div>
                        <p className={`font-semibold ${injuryLevel.color}`}>
                          {injuryLevel.label}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Call Status */}
                  {sos.emergency.canReceiveCall !== undefined && (
                    <div className="flex items-center gap-2 text-sm">
                      {sos.emergency.canReceiveCall ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-500" />
                      )}
                      <span>
                        {sos.emergency.canReceiveCall
                          ? "Can receive calls"
                          : "Cannot receive calls"}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <AlertCircle className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground mb-3">
                    No emergency details added yet
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowContextDialog(true)}
                  >
                    Add Details
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Other Person Details */}
          {sos.otherPerson && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  Person in Need
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-muted/30 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">Name</p>
                    <p className="font-medium truncate">
                      {sos.otherPerson.name}
                    </p>
                  </div>
                  <div className="bg-muted/30 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">
                      Relation
                    </p>
                    <p className="font-medium">{sos.otherPerson.relation}</p>
                  </div>
                </div>
                <div className="bg-muted/30 rounded-lg p-3">
                  <p className="text-xs text-muted-foreground mb-1">Phone</p>
                  <a
                    href={`tel:${sos.otherPerson.phone}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {sos.otherPerson.phone}
                  </a>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Assigned Officer */}
          {sos.acknowledgedBy && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  Assigned Officer
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg mb-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">
                      {sos.acknowledgedBy.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {sos.acknowledgedBy.phone}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      window.open(`tel:${sos.acknowledgedBy.phone}`)
                    }
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    Call
                  </Button>
                  <MessageButton
                    sosId={sos.id}
                    status={sos.status}
                    unreadCount={sos.unreadMessageCount || 0}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Timeline Card */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SosTimeline
                timestamps={{
                  created: sos.timestamps?.created,
                  acknowledged: sos.timestamps?.acknowledged,
                  responded: sos.timestamps?.responded,
                  resolved: sos.timestamps?.resolved,
                }}
              />
            </CardContent>
          </Card>

          {/* Resolution */}
          {sos.resolution && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  Resolution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
                  <p className="font-medium text-green-700 dark:text-green-400 mb-1">
                    {sos.resolution.type}
                  </p>
                  {sos.resolution.notes && (
                    <p className="text-sm text-green-600 dark:text-green-500">
                      {sos.resolution.notes}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Emergency Details Dialog - Fixed Overlay */}
        <Dialog open={showContextDialog} onOpenChange={setShowContextDialog}>
          <DialogOverlay className="bg-black/50 backdrop-blur-sm" />
          <DialogContent className="sm:max-w-md bg-[var(--bg)] border-[var(--border)]">
            <DialogHeader>
              <DialogTitle className="text-xl font-heading">
                Tell us what happened
              </DialogTitle>
              <p className="text-sm text-muted-foreground">
                Help responders understand the situation
              </p>
            </DialogHeader>
            <EmergencyDetailsFormSimple
              onSubmit={onUpdateContext}
              isLoading={isUpdatingContext}
            />
          </DialogContent>
        </Dialog>
      </div>
    </PageTransition>
  );
}
