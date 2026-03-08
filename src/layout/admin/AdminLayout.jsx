

import { useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useSelector, useDispatch } from "react-redux";
import { logoutUser } from "@/features/auth/store/auth.slice";
import { usePermissions } from "@/hooks/usePermissions";
import { getSidebarLinks } from "@/config/navigation";
import TopNav from "@/components/shared/TopNav";
import ThemeToggle from "@/components/shared/ThemeToggle";
import PageTransition from "@/styles/animations/PageTransition";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Menu, LogOut } from "lucide-react";
import { useGetProfileQuery } from "@/store/api/profileApi";
import { cn } from "@/lib/utils";

/* ── Role-based profile route ─────────────────────────────────────────────── */
function getProfileRoute(role, isSuperadmin) {
  if (isSuperadmin) return "/superadmin/profile";
  if (role === "admin" || role === "police") return "/admin/profile";
  return "/home/profile"; // fallback
}

// ── Single sidebar item ──────────────────────────────────────────────────────
function SidebarItem({ item, activeSos = 0, onNavigate }) {
  const location = useLocation();
  const Icon = item.icon;
  const badgeCount = item.badge === "sos" ? activeSos : 0;
  const isActive =
    item.path === "/admin" || item.path === "/superadmin"
      ? location.pathname === item.path
      : location.pathname.startsWith(item.path);

  return (
    <Link
      to={item.path}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium",
        "transition-all duration-150 no-underline",
        isActive
          ? "bg-primary/10 text-primary font-semibold"
          : "text-muted-foreground hover:text-foreground hover:bg-accent",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="flex-1 truncate">{item.label}</span>
      {badgeCount > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[10px] font-bold text-white shrink-0">
          {badgeCount}
        </span>
      )}
    </Link>
  );
}

// ── Sidebar nav groups ───────────────────────────────────────────────────────
function SidebarNav({ groups, activeSos, onNavigate }) {
  return (
    <nav className="flex flex-col gap-0.5 px-3 py-2">
      {groups.map((group, gi) => (
        <div key={gi} className={gi > 0 ? "mt-1" : ""}>
          <p className="px-3 pt-3 pb-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider select-none">
            {group.group}
          </p>
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => (
              <SidebarItem
                key={item.path}
                item={item}
                activeSos={activeSos}
                onNavigate={onNavigate}
              />
            ))}
          </div>
          {gi < groups.length - 1 && <Separator className="mt-3" />}
        </div>
      ))}
    </nav>
  );
}

// ── Desktop sidebar shell ────────────────────────────────────────────────────
function SidebarShell({ groups, activeSos, onNavigate }) {
  return (
    <ScrollArea className="flex-1">
      <SidebarNav
        groups={groups}
        activeSos={activeSos}
        onNavigate={onNavigate}
      />
    </ScrollArea>
  );
}

// ── AdminLayout ──────────────────────────────────────────────────────────────
export default function AdminLayout() {
  const navigate = useNavigate();
  const { role, isSuperadmin } = usePermissions();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);

  const { data: profileData } = useGetProfileQuery(undefined, {
    skip: !isAuthenticated,
  });
  const profileImage = profileData?.data?.profileImage ?? null;

  const sidebarGroups = getSidebarLinks(role);
  const activeSos = 0;
  const profileRoute = getProfileRoute(role, isSuperadmin);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  // FIXED: Close sheet function
  const closeSheet = () => setOpen(false);

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* ── Top row ── */}
      <div className="flex items-center shrink-0 bg-card border-b border-border">
        {/* Mobile hamburger */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open navigation"
              className="md:hidden h-[60px] w-14 rounded-none border-r border-border shrink-0"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>

          {/* ── Mobile sheet ── */}
          <SheetContent
            side="left"
            className="w-[270px] p-0 flex flex-col bg-card"
          >
            {/* FIXED: Avatar row with working image and navigation */}
            <div className="p-4 pb-3 border-b border-border shrink-0">
              <button
                type="button"
                onClick={() => {
                  navigate(profileRoute);
                  closeSheet();
                }}
                className="flex items-center gap-3 w-full text-left rounded-xl p-2 -m-2 hover:bg-accent transition-colors group"
              >
                {/* Avatar with image */}
                <div className="h-11 w-11 rounded-full border-2 border-primary/30 group-hover:border-primary/60 transition-colors shrink-0 overflow-hidden bg-primary/10 flex items-center justify-center">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt={user?.name ?? ""}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        // Show fallback on error
                        e.currentTarget.parentElement.innerHTML = `<span class="text-sm font-bold text-primary font-heading">${initials}</span>`;
                      }}
                    />
                  ) : (
                    <span className="text-sm font-bold text-primary font-heading">
                      {initials}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                    {user?.name ?? "User"}
                  </p>
                  <p className="text-[11px] text-muted-foreground capitalize mt-0.5">
                    {user?.role ?? ""}
                  </p>
                  <p className="text-[10px] text-primary/70 mt-0.5">
                    View profile →
                  </p>
                </div>
              </button>
            </div>

            {/* Sheet body */}
            <div className="flex-1 overflow-y-auto flex flex-col px-3 py-3 gap-1">
              {/* Theme toggle */}
              <div className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-accent/50 mb-1">
                <span className="text-sm font-medium text-foreground">
                  Theme
                </span>
                <ThemeToggle />
              </div>

              <Separator className="my-1" />

              {/* Sidebar nav groups */}
              {sidebarGroups.map((group, gi) => (
                <div key={gi} className={gi > 0 ? "mt-1" : ""}>
                  <p className="px-3 pt-2 pb-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider select-none">
                    {group.group}
                  </p>
                  <div className="flex flex-col gap-0.5">
                    {group.items.map((item) => (
                      <SidebarItem
                        key={item.path}
                        item={item}
                        activeSos={activeSos}
                        onNavigate={() => setOpen(false)}
                      />
                    ))}
                  </div>
                  {gi < sidebarGroups.length - 1 && (
                    <Separator className="mt-2" />
                  )}
                </div>
              ))}

              {/* Sign out */}
              <div className="flex-1" />
              <Separator className="my-1" />
              <button
                onClick={() => {
                  setOpen(false);
                  dispatch(logoutUser());
                }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors w-full"
              >
                <LogOut className="h-[18px] w-[18px] shrink-0" />
                Sign Out
              </button>
            </div>
          </SheetContent>
        </Sheet>

        {/* TopNav */}
        <div className="flex-1 overflow-hidden">
          <TopNav activeSos={activeSos} showMobileSheet={false} />
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop sidebar */}
        <aside className="hidden md:flex flex-col w-[220px] shrink-0 bg-card border-r border-border overflow-hidden">
          <SidebarShell
            groups={sidebarGroups}
            activeSos={activeSos}
            onNavigate={undefined}
          />
        </aside>

        {/* Page content */}
        <ScrollArea className="flex-1">
          <AnimatePresence mode="wait">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </ScrollArea>
      </div>
    </div>
  );
}