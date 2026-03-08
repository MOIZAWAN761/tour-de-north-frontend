import { useState, useCallback, useDeferredValue } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Loader2, User, Mail, Phone, Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions";
import { useGetUsersQuery } from "../../../../store/api/profileApi";
import { FadeIn } from "@/styles/animations/PageTransition";

/* ============================================
   UserListPage
   - For superadmin: /superadmin/users
   - For admin: /admin/users
   - Shows all users with search/filter
   - Click row to view user details
============================================ */

const ROLE_FILTERS = [
  { value: "all", label: "All Roles" },
  { value: "user", label: "Users" },
  { value: "police", label: "Police" },
  { value: "admin", label: "Admins" },
  { value: "superadmin", label: "Superadmins" },
];

function UserRowSkeleton() {
  return (
    <div className="flex items-center gap-3 p-3 border border-[var(--border)] rounded-xl bg-card">
      <Skeleton className="h-10 w-10 rounded-full shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}

function UserRow({ user, onClick }) {
  const { isSuperadmin } = usePermissions();
  const initials =
    user.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";

  const roleColors = {
    superadmin: "bg-purple-100 text-purple-700 border-purple-200",
    admin: "bg-blue-100 text-blue-700 border-blue-200",
    police: "bg-teal-100 text-teal-700 border-teal-200",
    user: "bg-gray-100 text-gray-700 border-gray-200",
  };

  return (
    <div
      onClick={() => onClick(user.id)}
      className="flex items-center gap-3 p-3 border border-[var(--border)] rounded-xl bg-card hover:border-[var(--primary)]/50 hover:shadow-sm transition-all cursor-pointer group"
    >
      <Avatar className="h-10 w-10 shrink-0 border-2 border-[var(--border)] group-hover:border-[var(--primary)]/30 transition-colors">
        <AvatarFallback className="bg-[var(--primary)]/10 text-[var(--primary)] text-xs font-bold">
          {initials}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold text-theme truncate">
            {user.name}
          </span>
          <Badge
            className={cn(
              "text-[10px] px-1.5 py-0 capitalize",
              roleColors[user.role],
            )}
          >
            {user.role}
          </Badge>
        </div>

        <div className="flex items-center gap-3 mt-1 text-xs text-muted flex-wrap">
          <span className="flex items-center gap-1">
            <Mail className="w-3 h-3" />
            {user.email}
          </span>
          <span className="flex items-center gap-1">
            <Phone className="w-3 h-3" />
            {user.phone}
          </span>
          {user.city && <span className="text-muted/60">· {user.city}</span>}
        </div>
      </div>

      {/* Verified badges - optional */}
      <div className="hidden sm:flex items-center gap-1 shrink-0">
        {user.verified?.email && (
          <Badge
            variant="outline"
            className="text-[9px] px-1 border-green-500 text-green-600"
          >
            Email
          </Badge>
        )}
        {user.verified?.phone && (
          <Badge
            variant="outline"
            className="text-[9px] px-1 border-green-500 text-green-600"
          >
            Phone
          </Badge>
        )}
      </div>
    </div>
  );
}

export default function UserListPage() {
  const navigate = useNavigate();
  const { isSuperadmin } = usePermissions();

  // Filters state
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(1);
  const deferredSearch = useDeferredValue(search);

  // Build query params
  const queryParams = {
    ...(deferredSearch && { search: deferredSearch }),
    ...(roleFilter !== "all" && { role: roleFilter }),
    page,
    limit: 20,
    sortBy: "created_at",
    order: "desc",
  };

  const { data, isLoading, isFetching, isError } =
    useGetUsersQuery(queryParams);

  const users = data?.data ?? [];
  const pagination = data?.pagination ?? {
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  };

  // Handlers
  const handleSearch = useCallback((e) => {
    setSearch(e.target.value);
    setPage(1);
  }, []);

  const handleRoleChange = useCallback((value) => {
    setRoleFilter(value);
    setPage(1);
  }, []);

  const handlePageChange = useCallback((newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleUserClick = (userId) => {
    const basePath = isSuperadmin ? "/superadmin" : "/admin";
    navigate(`${basePath}/users/${userId}`);
  };

  return (
    <FadeIn>
      <div className="p-6 max-w-3xl mx-auto pb-12">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-heading font-bold text-theme">
            User Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {pagination.total} total users
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            <Input
              value={search}
              onChange={handleSearch}
              placeholder="Search by name, email, phone..."
              className="pl-9 h-9 bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)]"
            />
          </div>

          <Select value={roleFilter} onValueChange={handleRoleChange}>
            <SelectTrigger className="w-full sm:w-40 h-9 border-[var(--border)] bg-card text-theme">
              <SelectValue placeholder="Filter by role" />
            </SelectTrigger>
            <SelectContent className="bg-[var(--bg)] border-[var(--border)]">
              {ROLE_FILTERS.map((filter) => (
                <SelectItem
                  key={filter.value}
                  value={filter.value}
                  className="text-theme cursor-pointer focus:bg-[var(--primary)] focus:text-white"
                >
                  {filter.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Loading/Fetching indicator */}
        <div className="flex items-center gap-2 mb-3">
          {isFetching && !isLoading && (
            <Loader2 className="w-3.5 h-3.5 text-muted animate-spin" />
          )}
          <span className="text-xs text-muted">
            Showing {users.length} of {pagination.total} users
          </span>
        </div>

        {/* Users list */}
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <UserRowSkeleton key={i} />
            ))}
          </div>
        ) : isError ? (
          <div className="text-center py-16">
            <p className="text-sm text-muted">Failed to load users.</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-2 text-xs text-[var(--primary)] hover:underline"
            >
              Try again
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-[var(--border)] rounded-xl">
            <User className="w-12 h-12 text-muted/30 mx-auto mb-2" />
            <p className="text-sm text-muted">No users found</p>
            {(search || roleFilter !== "all") && (
              <button
                onClick={() => {
                  setSearch("");
                  setRoleFilter("all");
                  setPage(1);
                }}
                className="mt-2 text-xs text-[var(--primary)] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {users.map((user) => (
              <UserRow key={user.id} user={user} onClick={handleUserClick} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
              className="h-8 px-3 text-xs border-[var(--border)] text-theme"
            >
              ← Prev
            </Button>
            <span className="text-xs text-muted">
              {page} / {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => handlePageChange(page + 1)}
              className="h-8 px-3 text-xs border-[var(--border)] text-theme"
            >
              Next →
            </Button>
          </div>
        )}
      </div>
    </FadeIn>
  );
}
