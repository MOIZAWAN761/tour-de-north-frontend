// src/features/sos/pages/admin/AdminSosDetailPage.jsx

import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAdminSosDetail } from "../hooks/useAdminSos";
import PageTransition from "@/styles/animations/PageTransition";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import SosStatusBadge from "../components/SosStatusBadge";
import SosTimeline from "../components/SosTimeline";
import MessageButton from "@/features/messaging/components/MessageButton"; // Import chat button
import {
  EMERGENCY_TYPES,
  INJURY_LEVELS,
  RESOLUTION_TYPES,
} from "../config/sosConfig";
import { formatSOSTime } from "@/utils/date";
import {
  ChevronLeft,
  CheckCircle,
  Truck,
  CheckCheck,
  Loader2,
  AlertCircle,
  MapPin,
  User,
  Phone,
  Mail,
  Heart,
  Users,
  FileText,
  ExternalLink,
  ShieldAlert,
  Flag,
  Clock,
  Calendar,
  UserCog,
  MessageCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Helper components
function SectionLabel({ children }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-wider text-muted mt-5 mb-2">
      {children}
    </p>
  );
}

function InfoRow({ icon: Icon, label, value, href, mono = false, className }) {
  if (!value && value !== 0) return null;
  return (
    <div
      className={cn(
        "flex items-center gap-2.5 py-2 border-b border-[var(--border)] last:border-0",
        className,
      )}
    >
      <Icon className="w-3.5 h-3.5 text-muted shrink-0" />
      <span className="text-xs text-muted w-24 shrink-0">{label}</span>
      {href ? (
        <a
          href={href}
          className="text-xs text-[var(--primary)] hover:underline truncate font-medium"
        >
          {value}
        </a>
      ) : (
        <span
          className={cn("text-xs truncate font-medium", mono && "font-mono")}
        >
          {value}
        </span>
      )}
    </div>
  );
}

function EmergencyTypeBadge({ type }) {
  const config = EMERGENCY_TYPES[type];
  if (!config) return null;
  const Icon = config.icon;
  return (
    <Badge variant="outline" className="gap-1 px-2 py-1 text-xs">
      <Icon className="w-3 h-3" />
      {config.label}
    </Badge>
  );
}

function InjuryBadge({ level }) {
  const config = INJURY_LEVELS[level];
  if (!config) return null;
  return (
    <Badge
      variant="outline"
      className={cn("gap-1 px-2 py-1 text-xs", config.color)}
    >
      {config.label}
    </Badge>
  );
}

export default function AdminSosDetailPage() {
  const { sosId } = useParams();
  const navigate = useNavigate();
  const [showResolveDialog, setShowResolveDialog] = useState(false);
  const [resolutionType, setResolutionType] = useState("");
  const [resolutionNotes, setResolutionNotes] = useState("");

  const {
    sos,
    isLoading,
    isError,
    error,
    isAcknowledging,
    isUpdatingStatus,
    isResolving,
    handleAcknowledge,
    handleUpdateStatus,
    handleResolve,
  } = useAdminSosDetail(sosId);

  const onResolve = async () => {
    if (!resolutionType) return;
    await handleResolve(resolutionType, resolutionNotes);
    setShowResolveDialog(false);
  };

  if (isLoading) {
    return (
      <PageTransition>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </PageTransition>
    );
  }

  if (isError || !sos) {
    return (
      <PageTransition>
        <div className="flex flex-col items-center justify-center min-h-screen gap-3 p-4">
          <AlertCircle className="w-12 h-12 text-red-500" />
          <p className="text-sm text-muted-foreground">SOS not found</p>
          <Button onClick={() => navigate("/admin/sos")} variant="outline">
            Back to Queue
          </Button>
        </div>
      </PageTransition>
    );
  }

  const canAcknowledge = sos.status === "created";
  const canUpdateStatus =
    sos.status === "acknowledged" || sos.status === "responding";
  const canResolve = sos.status !== "resolved" && sos.status !== "cancelled";
  const canChat = ["acknowledged", "responding"].includes(sos.status); // Messaging allowed only after acknowledgment and before resolution

  // Format timestamps
  const createdTime = formatSOSTime(sos.timestamps?.created);
  const acknowledgedTime = formatSOSTime(sos.timestamps?.acknowledged);
  const respondedTime = formatSOSTime(sos.timestamps?.responded);
  const resolvedTime = formatSOSTime(sos.timestamps?.resolved);

  return (
    <PageTransition>
      <div className="min-h-screen bg-background pb-10">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b">
          <div className="max-w-3xl mx-auto flex items-center gap-3 px-4 py-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/admin/sos")}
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

        {/* Main Content */}
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
          {/* Action Buttons */}
          {canAcknowledge && (
            <Card className="border-primary/50 bg-primary/5">
              <CardContent className="p-4">
                <p className="text-sm mb-3">
                  This SOS is waiting for acknowledgment
                </p>
                <Button
                  onClick={handleAcknowledge}
                  disabled={isAcknowledging}
                  className="w-full"
                >
                  {isAcknowledging ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4 mr-2" />
                  )}
                  Acknowledge SOS
                </Button>
              </CardContent>
            </Card>
          )}

          {canUpdateStatus && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Update Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {sos.status === "acknowledged" && (
                  <Button
                    onClick={() => handleUpdateStatus("responding")}
                    disabled={isUpdatingStatus}
                    className="w-full"
                    variant="outline"
                  >
                    <Truck className="w-4 h-4 mr-2" />
                    Mark as Responding
                  </Button>
                )}
                <Button
                  onClick={() => setShowResolveDialog(true)}
                  disabled={isResolving}
                  className="w-full"
                  variant="default"
                >
                  <CheckCheck className="w-4 h-4 mr-2" />
                  Resolve SOS
                </Button>
              </CardContent>
            </Card>
          )}

          {/* User Information Card */}
          <Card>
            <CardHeader className="pb-2 flex-row items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                User Information
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  navigate(`/admin/users/${sos.user?.id}`)
                }
                className="h-7 gap-1 text-xs"
              >
                <UserCog className="w-3 h-3" />
                View Full Profile
              </Button>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">
                    {sos.user?.name || "Unknown"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    User ID: {sos.user?.id}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                <a
                  href={`tel:${sos.user?.phone}`}
                  className="flex items-center gap-2 p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <span className="truncate">{sos.user?.phone}</span>
                </a>
                <a
                  href={`mailto:${sos.user?.email}`}
                  className="flex items-center gap-2 p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span className="truncate">{sos.user?.email}</span>
                </a>
              </div>
            </CardContent>
          </Card>

          {/* Location Card */}
          {sos.location && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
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

          {/* SOS Details Card */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-primary" />
                SOS Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="gap-1">
                  <Flag className="w-3 h-3" />
                  {sos.sosFor === "self" ? "For Self" : "For Someone Else"}
                </Badge>
                {sos.emergency?.type && (
                  <EmergencyTypeBadge type={sos.emergency.type} />
                )}
                {sos.emergency?.userInjured && (
                  <InjuryBadge level={sos.emergency.userInjured} />
                )}
                {sos.fakeAlarmScore > 0 && (
                  <Badge variant="destructive" className="gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    Fake Score: {sos.fakeAlarmScore}
                  </Badge>
                )}
                {sos.autoFlagged && (
                  <Badge variant="destructive" className="gap-1">
                    <AlertCircle className="w-3 h-3" />
                    Auto-Flagged
                  </Badge>
                )}
              </div>

              {sos.emergency?.note && (
                <div className="bg-muted/30 rounded-lg p-3">
                  <p className="text-sm italic">"{sos.emergency.note}"</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-sm">
                {sos.emergency?.casualties && (
                  <div className="bg-muted/30 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1 text-muted-foreground">
                      <Users className="w-4 h-4" />
                      <span className="text-xs">Affected</span>
                    </div>
                    <p className="font-semibold">
                      {sos.emergency.casualties}{" "}
                      {sos.emergency.casualties === 1 ? "person" : "people"}
                    </p>
                  </div>
                )}
                {sos.emergency?.canReceiveCall !== undefined && (
                  <div className="bg-muted/30 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1 text-muted-foreground">
                      <Phone className="w-4 h-4" />
                      <span className="text-xs">Call Status</span>
                    </div>
                    <p className="font-semibold">
                      {sos.emergency.canReceiveCall
                        ? "Can receive calls"
                        : "Cannot receive calls"}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Other Person Details (if applicable) */}
          {sos.otherPerson && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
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

          {/* Acknowledged By (if assigned) */}
          {sos.acknowledgedBy && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  Assigned Officer
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between gap-3 p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold">{sos.acknowledgedBy.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {sos.acknowledgedBy.phone}
                      </p>
                    </div>
                  </div>
                  {/* Chat button - only if messaging allowed */}
                  {canChat && (
                    <MessageButton
                      sosId={sos.id}
                      status={sos.status}
                      unreadCount={sos.unreadMessageCount || 0}
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Chat button standalone if no assigned officer? (unlikely) - but we can also add a chat card */}
          {canChat && !sos.acknowledgedBy && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">Chat with User</span>
                  </div>
                  <MessageButton
                    sosId={sos.id}
                    status={sos.status}
                    unreadCount={sos.unreadMessageCount || 0}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Resolution (if resolved) */}
          {sos.resolution && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Resolution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
                  <p className="font-medium text-green-700 dark:text-green-400 mb-1">
                    {RESOLUTION_TYPES[sos.resolution.type]?.label ||
                      sos.resolution.type}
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

          {/* Timeline Card */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SosTimeline timestamps={sos.timestamps} />
            </CardContent>
          </Card>
        </div>

        {/* Resolve Dialog */}
        <Dialog open={showResolveDialog} onOpenChange={setShowResolveDialog}>
          <DialogContent className="bg-[var(--bg)] border-[var(--border)]">
            <DialogHeader>
              <DialogTitle className="text-xl font-heading">
                Resolve SOS
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Resolution Type *</Label>
                <Select
                  value={resolutionType}
                  onValueChange={setResolutionType}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select resolution type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(RESOLUTION_TYPES).map(([key, type]) => (
                      <SelectItem key={key} value={key}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Notes (Optional)</Label>
                <Textarea
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Add any additional notes..."
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowResolveDialog(false)}
              >
                Cancel
              </Button>
              <Button onClick={onResolve} disabled={isResolving}>
                {isResolving && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                Resolve
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PageTransition>
  );
}
