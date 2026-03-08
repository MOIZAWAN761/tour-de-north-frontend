// src/features/lostFound/pages/LostReportDetailPage.jsx
//
// USER SIDE — Lost Report Detail
//
// If isOwner:
//   - See full report + claims list (claimer name, phone, notes)
//   - Change status → resolved/found (removes from active list)
//   - Delete report
//
// If NOT owner (active report only):
//   - See item details + location
//   - "I Found This" claim button (if not already claimed)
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
  MessageSquare,
  User,
  Clock,
  AlertCircle,
  Loader2,
  ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
import ClaimSheet from "../components/ClaimSheet";
import {
  useGetLostReportByIdQuery,
  useUpdateLostReportStatusMutation,
  useDeleteLostReportMutation,
  useClaimLostItemMutation,
} from "@/store/api/lostFoundApi";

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

/* ── Section heading ────────────────────────────────────────────────────── */
function SectionLabel({ children }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-wider text-muted mt-5 mb-2">
      {children}
    </p>
  );
}

/* ── Single info row ────────────────────────────────────────────────────── */
function InfoRow({ icon: Icon, label, value, href }) {
  return (
    <div className="flex items-center gap-2.5 py-2 border-b border-[var(--border)] last:border-0">
      <Icon className="w-3.5 h-3.5 text-muted shrink-0" />
      <span className="text-xs text-muted w-20 shrink-0">{label}</span>
      {href ? (
        <a
          href={href}
          className="text-xs text-[var(--primary)] hover:underline truncate"
        >
          {value}
        </a>
      ) : (
        <span className="text-xs text-theme font-medium truncate">
          {value || "—"}
        </span>
      )}
    </div>
  );
}

/* ── Claim card ─────────────────────────────────────────────────────────── */
function ClaimCard({ claim }) {
  return (
    <div className="p-3 bg-card border border-[var(--border)] rounded-xl space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-[var(--primary)]/10 flex items-center justify-center">
            <User className="w-3.5 h-3.5 text-[var(--primary)]" />
          </div>
          <div>
            <p className="text-xs font-semibold text-theme">
              {claim.claimer_name}
            </p>
            <p className="text-[10px] text-muted">
              {formatRelative(claim.created_at)}
            </p>
          </div>
        </div>
        {claim.claimer_phone && (
          <a
            href={`tel:${claim.claimer_phone}`}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium hover:bg-emerald-100 transition-colors"
          >
            <Phone className="w-3 h-3" />
            Call
          </a>
        )}
      </div>
      <p className="text-xs text-muted bg-[var(--border)]/30 rounded-lg px-2.5 py-2 leading-relaxed">
        {claim.notes}
      </p>
      {claim.claimer_email && (
        <p className="text-[11px] text-muted flex items-center gap-1">
          <Mail className="w-3 h-3" /> {claim.claimer_email}
        </p>
      )}
    </div>
  );
}

/* ── Main ───────────────────────────────────────────────────────────────── */
export default function LostReportDetailPage() {
  const { reportId } = useParams();
  const navigate = useNavigate();

  const [showClaimSheet, setShowClaimSheet] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const { data: res, isLoading, isError } = useGetLostReportByIdQuery(reportId);
  const report = res?.data;

  const [updateStatus, { isLoading: isUpdating }] =
    useUpdateLostReportStatusMutation();
  const [deleteReport, { isLoading: isDeleting }] =
    useDeleteLostReportMutation();
  const [claimItem, { isLoading: isClaiming }] = useClaimLostItemMutation();

  /* ── handlers ── */
  const handleStatusChange = async (status) => {
    try {
      await updateStatus({ reportId, status }).unwrap();
      toast.success(`Report marked as ${status}`);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update status");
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

  const handleClaim = async (notes) => {
    try {
      await claimItem({ reportId, notes }).unwrap();
      toast.success("Claim submitted! The owner will see your info.");
      setShowClaimSheet(false);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to submit claim");
      throw err;
    }
  };

  /* ── Loading / error states ── */
  if (isLoading) {
    return (
      <div className="space-y-4 pb-8">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-56 w-full rounded-2xl" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !report) {
    return (
      <div className="text-center py-20">
        <AlertCircle className="w-10 h-10 text-muted/30 mx-auto mb-3" />
        <p className="text-muted font-medium">Report not found</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-3 text-xs text-[var(--primary)] hover:underline"
        >
          ← Go back
        </button>
      </div>
    );
  }

  const isOwner = report.isOwner;
  const isActive = report.status === "active";
  const claims = report.claims || [];

  return (
    <div className="space-y-0 pb-10">
      {/* ── Back bar ── */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm text-muted hover:text-theme transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Lost Items</span>
        </button>

        {/* Owner actions */}
        {isOwner && (
          <div className="flex items-center gap-2">
            {isActive && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleStatusChange("resolved")}
                disabled={isUpdating}
                className="h-8 gap-1 text-xs border-emerald-200 text-emerald-700 hover:bg-emerald-50"
              >
                {isUpdating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                Mark Resolved
              </Button>
            )}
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
        )}
      </div>

      {/* ── Hero image ── */}
      <div className="relative h-52 rounded-2xl overflow-hidden bg-[var(--border)]">
        {report.item?.imageUrl ? (
          <img
            src={report.item.imageUrl}
            alt={report.item.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-muted">
            <div className="text-5xl">
              {getCategoryIcon(report.item?.category)}
            </div>
            <ImageIcon className="w-6 h-6 opacity-30" />
          </div>
        )}

        {/* Status badge */}
        <span
          className={cn(
            "absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-semibold capitalize",
            getStatusColor(report.status),
          )}
        >
          {report.status}
        </span>

        {/* Owner badge */}
        {isOwner && (
          <span className="absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-semibold bg-[var(--primary)] text-white">
            Your Report
          </span>
        )}
      </div>

      {/* ── Title + category ── */}
      <div className="mt-4">
        <h1 className="text-xl font-heading font-bold text-theme">
          {report.item?.name}
        </h1>
        <div className="flex items-center gap-1.5 mt-0.5">
          <Tag className="w-3.5 h-3.5 text-muted" />
          <span className="text-xs text-muted">{report.item?.category}</span>
          {report.claimCount > 0 && (
            <>
              <span className="text-muted">·</span>
              <Users className="w-3.5 h-3.5 text-muted" />
              <span className="text-xs text-muted">
                {report.claimCount} claim{report.claimCount !== 1 ? "s" : ""}
              </span>
            </>
          )}
        </div>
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

      {/* ── Details ── */}
      <SectionLabel>Details</SectionLabel>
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

      {/* ── Contact (shown for non-owner on active reports) ── */}
      {!isOwner &&
        isActive &&
        (report.contact?.phone || report.contact?.email) && (
          <>
            <SectionLabel>Contact Owner</SectionLabel>
            <div className="bg-card border border-[var(--border)] rounded-xl px-3 divide-y divide-[var(--border)]">
              {report.contact?.phone && (
                <InfoRow
                  icon={Phone}
                  label="Phone"
                  value={report.contact.phone}
                  href={`tel:${report.contact.phone}`}
                />
              )}
              {report.contact?.email && (
                <InfoRow
                  icon={Mail}
                  label="Email"
                  value={report.contact.email}
                  href={`mailto:${report.contact.email}`}
                />
              )}
            </div>
            <div className="flex items-start gap-2 mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-[11px] text-amber-700">
                Coordinate through police for safe handover. Do not meet
                directly.
              </p>
            </div>
          </>
        )}

      {/* ── Reporter info (owner + admin only, shown on own report) ── */}
      {isOwner && report.reporter && (
        <>
          <SectionLabel>Your Contact Info (visible to claimers)</SectionLabel>
          <div className="bg-card border border-[var(--border)] rounded-xl px-3 divide-y divide-[var(--border)]">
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
              />
            )}
          </div>
        </>
      )}

      {/* ── Claims section (owner only) ── */}
      {isOwner && (
        <>
          <SectionLabel>
            Claims ({claims.length}) — people who say they found your item
          </SectionLabel>

          {claims.length === 0 ? (
            <div className="text-center py-8 bg-card border border-[var(--border)] rounded-xl">
              <MessageSquare className="w-8 h-8 text-muted/30 mx-auto mb-2" />
              <p className="text-sm text-muted">No claims yet</p>
              <p className="text-xs text-muted/70 mt-0.5">
                When someone finds and claims your item, they appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {claims.map((c) => (
                <ClaimCard key={c.id} claim={c} />
              ))}
            </div>
          )}

          {/* Police tip */}
          {claims.length > 0 && (
            <div className="flex items-start gap-2 mt-2 p-2.5 rounded-xl bg-blue-50 border border-blue-200">
              <AlertCircle className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
              <p className="text-[11px] text-blue-700">
                Contact police to verify claimers and arrange safe handover at
                the station.
              </p>
            </div>
          )}
        </>
      )}

      {/* ── Non-owner Claim CTA ── */}
      {!isOwner && isActive && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-[var(--bg)]/95 backdrop-blur-sm border-t border-[var(--border)]">
          <Button
            className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-semibold text-sm gap-2"
            onClick={() => setShowClaimSheet(true)}
            disabled={isClaiming}
          >
            <CheckCircle2 className="w-4 h-4" />I Found This Item
          </Button>
        </div>
      )}

      {/* ── Sheets / Dialogs ── */}
      <ClaimSheet
        open={showClaimSheet}
        onOpenChange={setShowClaimSheet}
        type="lost"
        itemName={report.item?.name}
        onSubmit={handleClaim}
        isLoading={isClaiming}
      />

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-[var(--bg)] border-[var(--border)]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-theme">
              Delete Report?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted text-sm">
              This will permanently delete "{report.item?.name}" and all
              associated claims. This action cannot be undone.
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
              {isDeleting ? "Deleting…" : "Delete Report"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
