// src/components/shared/TopNav.jsx

import { useState,useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logoutUser } from "@/features/auth/store/auth.slice";
import { usePermissions } from "@/hooks/usePermissions";
import { getNavLinks } from "@/config/navigation";
import ThemeToggle from "@/components/shared/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useGetProfileQuery } from "@/store/api/profileApi";
import { useGetUnreadMessagesCountQuery } from "@/store/api/messagingApi";

import { useUserNotifications } from "@/features/notifications/hooks/useUserNotifications";
import { useUnreadCount } from "@/features/notifications/hooks/useUnreadCount";
import { Bell, MessageCircle, User, LogOut, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

/* ── Helper to get role‑based base path ────────────────────────────────── */
function getBaseRoute(role, isSuperadmin) {
  if (isSuperadmin) return "/superadmin";
  if (role === "admin" || role === "police") return "/admin";
  return "/home";
}

/* ── Role‑based profile route ─────────────────────────────────────────────── */
function getProfileRoute(role, isSuperadmin) {
  return getBaseRoute(role, isSuperadmin) + "/profile";
}

/* ── Notification dropdown ────────────────────────────────────────────────── */
// Inside TopNav.jsx, replace NotificationDropdown with this version:

function NotificationDropdown({ unreadCount, role, isSuperadmin }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { notifications, markAsRead, refetch } = useUserNotifications("all", 5);

  // Refetch when dropdown opens
  useEffect(() => {
    if (open) {
      refetch();
    }
  }, [open, refetch]);

  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await markAsRead(notification.id);
      }
      const baseRoute = getBaseRoute(role, isSuperadmin);
      if (notification.sosId) {
        navigate(`${baseRoute}/sos/${notification.sosId}`);
      } else {
        navigate(`${baseRoute}/notifications`);
      }
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Notifications"
          className="relative h-9 w-9 rounded-[10px] border border-border"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-600 border-2 border-card" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          {unreadCount > 0 && (
            <span className="text-[10px] font-normal text-muted-foreground">
              {unreadCount} unread
            </span>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {notifications.length === 0 ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            No notifications yet
          </div>
        ) : (
          <>
            {notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                className={cn(
                  "flex flex-col items-start gap-0.5 px-3 py-2.5 cursor-pointer",
                  !notification.isRead && "bg-primary/5",
                )}
              >
                <div className="flex items-start gap-2 w-full">
                  {!notification.isRead && (
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                  )}
                  <span
                    className={cn(
                      "text-sm leading-snug flex-1",
                      !notification.isRead
                        ? "font-medium text-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    {notification.title}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1 pl-3.5">
                  {notification.body}
                </p>
                <span className="text-[10px] text-muted-foreground pl-3.5">
                  {formatDistanceToNow(new Date(notification.createdAt), {
                    addSuffix: true,
                  })}
                </span>
              </DropdownMenuItem>
            ))}
          </>
        )}

        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link
            to={`${getBaseRoute(role, isSuperadmin)}/notifications`}
            className="w-full text-center text-xs text-primary font-medium justify-center"
          >
            View all notifications
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* ── Messages dropdown ────────────────────────────────────────────────────── */
function MessagesDropdown({ unreadCount, role, isSuperadmin }) {
  const navigate = useNavigate();
  const baseRoute = getBaseRoute(role, isSuperadmin);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Messages"
          className="relative h-9 w-9 rounded-[10px] border border-border"
        >
          <MessageCircle className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary border-2 border-card" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Messages</span>
          {unreadCount > 0 && (
            <span className="text-[10px] font-normal text-muted-foreground">
              {unreadCount} unread
            </span>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {unreadCount === 0 ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            No new messages
          </div>
        ) : (
          <div className="py-2 text-center text-sm text-muted-foreground">
            You have {unreadCount} unread message{unreadCount !== 1 ? "s" : ""}
          </div>
        )}

        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link
            to={`${baseRoute}/messages`}
            className="w-full text-center text-xs text-primary font-medium justify-center"
          >
            View all messages
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* ── Desktop nav link ─────────────────────────────────────────────────────── */
function NavLink({ link, activeSos = 0 }) {
  const location = useLocation();
  const Icon = link.icon;
  const badgeCount = link.badge === "sos" ? activeSos : 0;
  const isActive =
    link.path === "/admin" || link.path === "/superadmin"
      ? location.pathname === link.path
      : location.pathname.startsWith(link.path);

  return (
    <Link
      to={link.path}
      className={cn(
        "relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-[13px] font-medium",
        "transition-all duration-150 whitespace-nowrap shrink-0 no-underline",
        isActive
          ? "bg-primary/10 text-primary font-semibold"
          : "text-muted-foreground hover:text-foreground hover:bg-accent",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{link.label}</span>
      {badgeCount > 0 && (
        <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-bold text-white">
          {badgeCount}
        </span>
      )}
    </Link>
  );
}

/* ── Mobile sheet nav link ────────────────────────────────────────────────── */
function SheetNavLink({ link, activeSos = 0, onClose }) {
  const location = useLocation();
  const Icon = link.icon;
  const badgeCount = link.badge === "sos" ? activeSos : 0;
  const isActive =
    link.path === "/admin" || link.path === "/superadmin"
      ? location.pathname === link.path
      : location.pathname.startsWith(link.path);

  return (
    <Link
      to={link.path}
      onClick={onClose}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium",
        "transition-all duration-150 no-underline",
        isActive
          ? "bg-primary/10 text-primary font-semibold"
          : "text-muted-foreground hover:text-foreground hover:bg-accent",
      )}
    >
      <Icon className="h-[18px] w-[18px] shrink-0" />
      <span className="flex-1">{link.label}</span>
      {badgeCount > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[10px] font-bold text-white">
          {badgeCount}
        </span>
      )}
    </Link>
  );
}

/* ── TopNav ───────────────────────────────────────────────────────────────── */
export default function TopNav({ activeSos = 0, showMobileSheet = true }) {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { role, isAdminPanel, isSuperadmin } = usePermissions();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [sheetOpen, setSheetOpen] = useState(false);
  const closeSheet = () => setSheetOpen(false);

  const { data: profileData } = useGetProfileQuery(undefined, {
    skip: !isAuthenticated,
  });

  const { unreadCount } = useUnreadCount(); // notification unread count
  const { data: unreadMsgData } = useGetUnreadMessagesCountQuery(undefined, {
    skip: !isAuthenticated,
  });

  const unreadMessages = unreadMsgData?.data?.count || 0;
  const profileImage = profileData?.data?.profileImage ?? null;
  const navLinks = getNavLinks(role);
  const serverRole = profileData?.data?.role ?? role;
  const profileRoute = getProfileRoute(serverRole, isSuperadmin);
  const homeRoute = isSuperadmin
    ? "/superadmin"
    : isAdminPanel
      ? "/admin"
      : "/home";

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <header className="h-[60px] bg-card border-b border-border flex items-center px-4 sticky top-0 z-50 shrink-0 w-full">
      {/* Mobile Sheet */}
      {showMobileSheet && (
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open menu"
              className="md:hidden h-9 w-9 rounded-[10px] border border-border mr-3 shrink-0"
            >
              <Menu className="h-4 w-4" />
            </Button>
          </SheetTrigger>

          <SheetContent
            side="left"
            aria-label="Navigation menu"
            aria-describedby={undefined}
            className="w-[270px] p-0 flex flex-col bg-card border-r border-border"
          >
            <div className="p-4 pb-3 border-b border-border shrink-0">
              <button
                type="button"
                onClick={() => {
                  navigate(profileRoute);
                  closeSheet();
                }}
                className="flex items-center gap-3 w-full text-left rounded-xl p-2 -m-2 hover:bg-accent transition-colors group"
              >
                <div className="h-11 w-11 rounded-full border-2 border-primary/30 group-hover:border-primary/60 transition-colors shrink-0 overflow-hidden bg-primary/10 flex items-center justify-center">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt={user?.name ?? ""}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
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

            <div className="flex-1 overflow-y-auto flex flex-col px-3 py-3 gap-1">
              <div className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-accent/50 mb-1">
                <span className="text-sm font-medium text-foreground">
                  Theme
                </span>
                <ThemeToggle />
              </div>

              <Separator className="my-1" />

              {navLinks.map((link) => (
                <SheetNavLink
                  key={link.path}
                  link={link}
                  activeSos={activeSos}
                  onClose={closeSheet}
                />
              ))}

              <div className="flex-1" />
              <Separator className="my-1" />

              <button
                type="button"
                onClick={() => {
                  closeSheet();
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
      )}

      {/* Logo */}
      <Link
        to={homeRoute}
        className="flex items-center gap-2.5 no-underline shrink-0"
      >
        <div className="w-[34px] h-[34px] rounded-[10px] bg-primary flex items-center justify-center text-base shrink-0">
          🏔️
        </div>
        <span className="font-heading font-bold text-[15px] text-foreground tracking-tight whitespace-nowrap">
          TourDe North
          {isAdminPanel && (
            <span className="text-[9px] font-semibold text-primary ml-1.5 uppercase tracking-wide">
              {isSuperadmin ? "Superadmin" : "Admin"}
            </span>
          )}
        </span>
      </Link>

      {/* Desktop nav */}
      <Separator
        orientation="vertical"
        className="hidden md:block h-5 mx-4 shrink-0"
      />
      <nav className="hidden md:flex items-center gap-0.5 flex-1 overflow-x-auto">
        {navLinks.map((link) => (
          <NavLink key={link.path} link={link} activeSos={activeSos} />
        ))}
      </nav>

      <div className="flex-1 md:hidden" />

      {/* Right Actions */}
      <div className="flex items-center gap-1.5 shrink-0 ml-3">
        <div className="hidden md:block">
          <ThemeToggle />
        </div>

        {/* Notifications */}
        <div className="hidden md:block">
          <NotificationDropdown
            unreadCount={unreadCount}
            role={role}
            isSuperadmin={isSuperadmin}
          />
        </div>
        <Link
          to={`${getBaseRoute(role, isSuperadmin)}/notifications`}
          className="md:hidden no-underline"
        >
          <Button
            variant="ghost"
            size="icon"
            aria-label="Notifications"
            className="relative h-9 w-9 rounded-[10px] border border-border"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive border-2 border-card" />
            )}
          </Button>
        </Link>

        {/* Messages */}
        <div className="hidden md:block">
          <MessagesDropdown
            unreadCount={unreadMessages}
            role={role}
            isSuperadmin={isSuperadmin}
          />
        </div>
        <Link
          to={`${getBaseRoute(role, isSuperadmin)}/messages`}
          className="md:hidden no-underline"
        >
          <Button
            variant="ghost"
            size="icon"
            aria-label="Messages"
            className="relative h-9 w-9 rounded-[10px] border border-border"
          >
            <MessageCircle className="h-4 w-4" />
            {unreadMessages > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary border-2 border-card" />
            )}
          </Button>
        </Link>

        {/* Desktop avatar */}
        <Separator
          orientation="vertical"
          className="hidden md:block h-5 mx-1 shrink-0"
        />
        <div className="hidden md:block">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="focus:outline-none" aria-label="Profile menu">
                <Avatar className="h-9 w-9 cursor-pointer border-2 border-primary/30 hover:border-primary/60 transition-colors">
                  <AvatarImage
                    src={profileImage ?? ""}
                    alt={user?.name ?? ""}
                    className="w-full h-full object-cover"
                  />
                  <AvatarFallback className="bg-primary/10 text-primary font-heading font-bold text-xs">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel className="flex flex-col gap-0.5">
                <span className="font-semibold text-sm">
                  {user?.name ?? "User"}
                </span>
                <span className="text-[11px] text-muted-foreground font-normal capitalize">
                  {user?.role ?? ""}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />

              <DropdownMenuItem asChild>
                <Link
                  to={profileRoute}
                  className="cursor-pointer flex items-center gap-2"
                >
                  <User className="h-3.5 w-3.5" />
                  My Profile
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  closeSheet();
                  dispatch(logoutUser());
                }}
                className="text-destructive focus:text-destructive cursor-pointer flex items-center gap-2"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
