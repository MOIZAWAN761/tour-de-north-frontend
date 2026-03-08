// src/features/lostFound/pages/AdminLostReportDetailPage.jsx
//
// ADMIN SIDE — Lost Report Detail
//
// Admin can:
//   1. View full report + reporter info
//   2. See ALL claims with full claimer details — click claimer → user profile sheet
//   3. Run matching algorithm → see found items with match scores
//   4. Change status (active, resolved, expired)
//   5. Delete report
//   6. Mark as resolved → open ResolvedCaseFormSheet
//
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Phone,
  Mail,
  Tag,
  Users,
  CheckCircle2,
  Trash2,
  User,
  Clock,
  AlertCircle,
  Loader2,
  ImageIcon,
  Search,
  Zap,
  ChevronRight,
  Shield,
  CreditCard,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { getCategoryIcon, getStatusColor } from "../config/lostFoundConfig";
import ResolvedCaseFormSheet from "../components/admin/ResolvedCaseFormSheet";
import {
  useAdminGetLostReportByIdQuery,
  useAdminGetLostItemClaimsQuery,
  useFindMatchesForLostQuery,
  useAdminUpdateLostStatusMutation,
  useAdminDeleteLostReportMutation,
  useCreateResolvedCaseMutation,
} from "@/store/api/lostFoundApi";

/* ── helpers ─────────────────────────────────────────────────────────────── */
function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatRelative(d) {
  if (!d) return "";
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function SectionLabel({ children }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-wider text-muted mt-5 mb-2">
      {children}
    </p>
  );
}

function InfoRow({ icon: Icon, label, value, href, mono = false }) {
  return (
    <div className="flex items-center gap-2.5 py-2 border-b border-[var(--border)] last:border-0">
      <Icon className="w-3.5 h-3.5 text-muted shrink-0" />
      <span className="text-xs text-muted w-24 shrink-0">{label}</span>
      {href ? (
        <a
          href={href}
          className="text-xs text-[var(--primary)] hover:underline truncate"
        >
          {value}
        </a>
      ) : (
        <span
          className={cn(
            "text-xs text-theme font-medium truncate",
            mono && "font-mono",
          )}
        >
          {value || "—"}
        </span>
      )}
    </div>
  );
}

/* ── Match score badge ─────────────────────────────────────────────────────── */
function MatchScoreBadge({ score }) {
  const color =
    score >= 80
      ? "bg-emerald-100 text-emerald-700"
      : score >= 50
        ? "bg-amber-100 text-amber-700"
        : "bg-gray-100 text-gray-500";
  return (
    <span
      className={cn(
        "px-2 py-0.5 rounded-full text-xs font-bold shrink-0",
        color,
      )}
    >
      {score}% match
    </span>
  );
}

/* ── Claim row in admin view ──────────────────────────────────────────────── */
function AdminClaimRow({ claim, onViewUser }) {
  return (
    <div className="p-3 bg-card border border-[var(--border)] rounded-xl">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-full bg-[var(--primary)]/10 flex items-center justify-center shrink-0">
            <User className="w-3.5 h-3.5 text-[var(--primary)]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-theme truncate">
              {claim.claimer_name}
            </p>
            <p className="text-[10px] text-muted">
              {formatRelative(claim.created_at)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {claim.claimer_phone && (
            <a
              href={`tel:${claim.claimer_phone}`}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium hover:bg-emerald-100 transition-colors"
            >
              <Phone className="w-3 h-3" />
              Call
            </a>
          )}
          <button
            onClick={() => onViewUser(claim.claimer_id)}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-xs font-medium hover:bg-blue-100 transition-colors"
          >
            <Shield className="w-3 h-3" />
            View Profile
          </button>
        </div>
      </div>
      <p className="text-xs text-muted bg-[var(--border)]/30 rounded-lg px-2.5 py-2 mt-2 leading-relaxed">
        {claim.notes}
      </p>
    </div>
  );
}

/* ── Match card ───────────────────────────────────────────────────────────── */
function MatchCard({ match, onResolve }) {
  return (
    <div className="p-3 bg-card border border-[var(--border)] rounded-xl">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {match.item?.imageUrl ? (
            <img
              src={match.item.imageUrl}
              alt={match.item.name}
              className="w-12 h-12 rounded-lg object-cover shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-lg bg-[var(--border)] flex items-center justify-center text-xl shrink-0">
              {getCategoryIcon(match.item?.category)}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs font-semibold text-theme truncate">
              {match.item?.name}
            </p>
            <p className="text-[11px] text-muted">{match.location?.found}</p>
            {match.finder && (
              <p className="text-[11px] text-muted">
                Finder: {match.finder.name} ·{" "}
                <a
                  href={`tel:${match.finder.phone}`}
                  className="text-[var(--primary)]"
                >
                  {match.finder.phone}
                </a>
              </p>
            )}
          </div>
        </div>
        <MatchScoreBadge score={match.matchScore} />
      </div>

      <div className="flex gap-2 mt-2.5">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 h-7 text-xs border-[var(--border)] text-theme"
          onClick={() => onResolve(match.id)}
        >
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Resolve with this
        </Button>
      </div>
    </div>
  );
}

/* ── Main export ─────────────────────────────────────────────────────────── */
export default function AdminLostReportDetailPage() {
  const { reportId } = useParams();
  const navigate = useNavigate();

  const [showResolveSheet, setShowResolveSheet] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedFoundId, setSelectedFoundId] = useState(null);
  const [showMatches, setShowMatches] = useState(false);

  const { data: res, isLoading } = useAdminGetLostReportByIdQuery(reportId);
  const { data: claimsRes, isLoading: loadingClaims } =
    useAdminGetLostItemClaimsQuery(reportId);
  const { data: matchRes, isFetching: loadingMatches } =
    useFindMatchesForLostQuery(reportId, { skip: !showMatches });

  const report = res?.data;
  const claims = claimsRes?.data || [];
  const matches = matchRes?.data || [];

  const [updateStatus, { isLoading: isUpdating }] =
    useAdminUpdateLostStatusMutation();
  const [deleteReport, { isLoading: isDeleting }] =
    useAdminDeleteLostReportMutation();
  const [createResolved, { isLoading: isResolving }] =
    useCreateResolvedCaseMutation();

  /* ── handlers ── */
  const handleStatusChange = async (status) => {
    try {
      await updateStatus({ reportId, status }).unwrap();
      toast.success(`Status updated to ${status}`);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteReport(reportId).unwrap();
      toast.success("Report deleted");
      navigate(-1);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to delete");
    }
  };

  const handleResolve = async (body) => {
    try {
      await createResolved(body).unwrap();
      toast.success("Case resolved successfully");
      setShowResolveSheet(false);
      navigate(-1);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to resolve");
    }
  };

  const handleViewUser = (userId) => {
    navigate(`/admin/users/${userId}`, { state: { readOnly: true } });
  };

  const handleResolveWithMatch = (foundReportId) => {
    setSelectedFoundId(foundReportId);
    setShowResolveSheet(true);
  };

  /* ── Loading ── */
  if (isLoading) {
    return (
      <div className="space-y-4 pb-8">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-52 w-full rounded-2xl" />
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-12 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-20">
        <AlertCircle className="w-10 h-10 text-muted/30 mx-auto mb-3" />
        <p className="text-muted">Report not found</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-3 text-xs text-[var(--primary)] hover:underline"
        >
          ← Go back
        </button>
      </div>
    );
  }

  const isActive = report.status === "active";

  return (
    <div className="space-y-0 pb-10">
      {/* ── Back bar ── */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm text-muted hover:text-theme"
        >
          <ArrowLeft className="w-4 h-4" />
          Lost Reports
        </button>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowResolveSheet(true)}
            className="h-8 gap-1 text-xs border-emerald-200 text-emerald-700 hover:bg-emerald-50"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Resolve
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDeleteDialog(true)}
            className="h-8 gap-1 text-xs border-red-200 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </Button>
        </div>
      </div>

      {/* ── Hero image ── */}
      <div className="relative h-48 rounded-2xl overflow-hidden bg-[var(--border)]">
        {report.item?.imageUrl ? (
          <img
            src={report.item.imageUrl}
            alt={report.item.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">
            {getCategoryIcon(report.item?.category)}
          </div>
        )}
        <span
          className={cn(
            "absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-semibold capitalize",
            getStatusColor(report.status),
          )}
        >
          {report.status}
        </span>
        <span className="absolute top-3 right-3 px-2 py-1 rounded-full bg-black/60 text-white text-xs font-semibold">
          Report #{report.id}
        </span>
      </div>

      {/* ── Title ── */}
      <div className="mt-4">
        <h1 className="text-xl font-heading font-bold text-theme">
          {report.item?.name}
        </h1>
        <div className="flex items-center gap-1.5 mt-0.5">
          <Tag className="w-3.5 h-3.5 text-muted" />
          <span className="text-xs text-muted">{report.item?.category}</span>
          <span className="text-muted">·</span>
          <Users className="w-3.5 h-3.5 text-muted" />
          <span className="text-xs text-muted">
            {claims.length} claim{claims.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* ── Status change ── */}
      <SectionLabel>Update Status</SectionLabel>
      <div className="flex gap-1.5 flex-wrap">
        {["active", "resolved", "expired"].map((s) => (
          <button
            key={s}
            onClick={() => handleStatusChange(s)}
            disabled={isUpdating || report.status === s}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-semibold border transition-all capitalize",
              report.status === s
                ? getStatusColor(s) + " ring-2 ring-[var(--primary)]/30"
                : "border-[var(--border)] text-muted hover:border-[var(--primary)] hover:text-theme",
              isUpdating && "opacity-50 pointer-events-none",
            )}
          >
            {isUpdating ? (
              <Loader2 className="w-3 h-3 animate-spin inline" />
            ) : (
              s
            )}
          </button>
        ))}
      </div>

      {/* ── Description ── */}
      {report.item?.description && (
        <>
          <SectionLabel>Description</SectionLabel>
          <p className="text-sm text-theme leading-relaxed bg-card border border-[var(--border)] rounded-xl px-3 py-2.5">
            {report.item.description}
          </p>
        </>
      )}

      {/* ── Report details ── */}
      <SectionLabel>Report Details</SectionLabel>
      <div className="bg-card border border-[var(--border)] rounded-xl px-3 divide-y divide-[var(--border)]">
        <InfoRow icon={MapPin} label="Lost at" value={report.location?.name} />
        <InfoRow
          icon={Calendar}
          label="Lost date"
          value={formatDate(report.dates?.lost)}
        />
        <InfoRow
          icon={Clock}
          label="Reported"
          value={formatDate(report.dates?.reported)}
        />
        {report.dates?.resolved && (
          <InfoRow
            icon={CheckCircle2}
            label="Resolved"
            value={formatDate(report.dates.resolved)}
          />
        )}
      </div>

      {/* ── Reporter info + View Profile button — always visible ── */}
      <SectionLabel>Reporter</SectionLabel>
      {report.reporter && (
        <div className="bg-card border border-[var(--border)] rounded-xl px-3 divide-y divide-[var(--border)] mb-2">
          <InfoRow icon={User} label="Name" value={report.reporter.name} />
          <InfoRow
            icon={Phone}
            label="Phone"
            value={report.reporter.phone}
            href={`tel:${report.reporter.phone}`}
          />
          {report.reporter.email && (
            <InfoRow
              icon={Mail}
              label="Email"
              value={report.reporter.email}
              href={`mailto:${report.reporter.email}`}
            />
          )}
        </div>
      )}
      {report.userId && (
        <button
          onClick={() => handleViewUser(report.userId)}
          className="w-full flex items-center justify-center gap-2 h-9 rounded-xl bg-[var(--primary)]/10 border border-[var(--primary)]/20 text-[var(--primary)] text-xs font-semibold hover:bg-[var(--primary)]/20 transition-colors"
        >
          <Shield className="w-3.5 h-3.5" />
          View Full Reporter Profile
        </button>
      )}

      {/* ── Claims ── */}
      <SectionLabel>
        Claims ({claims.length}) — people who say they found this item
      </SectionLabel>

      {loadingClaims ? (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : claims.length === 0 ? (
        <div className="text-center py-8 bg-card border border-[var(--border)] rounded-xl">
          <Users className="w-8 h-8 text-muted/30 mx-auto mb-2" />
          <p className="text-sm text-muted">No claims yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {claims.map((c) => (
            <AdminClaimRow key={c.id} claim={c} onViewUser={handleViewUser} />
          ))}
        </div>
      )}

      {/* ── Matching algorithm ── */}
      <SectionLabel>Found Item Matches</SectionLabel>

      {!showMatches ? (
        <Button
          variant="outline"
          onClick={() => setShowMatches(true)}
          className="w-full h-10 border-[var(--border)] text-theme gap-2 border-dashed"
        >
          <Zap className="w-4 h-4 text-amber-500" />
          Run Matching Algorithm
        </Button>
      ) : loadingMatches ? (
        <div className="flex items-center gap-2 py-4 justify-center">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--primary)]" />
          <span className="text-sm text-muted">Searching for matches…</span>
        </div>
      ) : matches.length === 0 ? (
        <div className="text-center py-8 bg-card border border-[var(--border)] rounded-xl">
          <Search className="w-8 h-8 text-muted/30 mx-auto mb-2" />
          <p className="text-sm text-muted">No matching found items</p>
          <p className="text-xs text-muted/70 mt-0.5">
            The algorithm checks category, location, and date proximity.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <p className="text-xs text-muted">
              {matches.length} potential match{matches.length !== 1 ? "es" : ""}{" "}
              found
            </p>
          </div>
          {matches.map((m) => (
            <MatchCard
              key={m.id}
              match={m}
              onResolve={handleResolveWithMatch}
            />
          ))}
        </div>
      )}

      {/* ── Sheets / Dialogs ── */}
      <ResolvedCaseFormSheet
        open={showResolveSheet}
        onOpenChange={setShowResolveSheet}
        prefillLostReportId={reportId}
        prefillFoundReportId={selectedFoundId}
        lostItemName={report.item?.name}
        onSubmit={handleResolve}
        isLoading={isResolving}
      />

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-[var(--bg)] border-[var(--border)]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-theme">
              Delete Report?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted text-sm">
              Delete "{report.item?.name}" (Report #{report.id}) and all
              associated claims. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[var(--border)] text-theme">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
