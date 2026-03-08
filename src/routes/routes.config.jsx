//



// src/routes/routes.config.jsx
import { lazy, Suspense } from "react";
import AuthLayout         from "@/layout/auth/AuthLayout";
import MainLayout         from "@/layout/main/MainLayout";
import AdminLayout        from "@/layout/admin/AdminLayout";
import ProtectedRoute     from "@/routes/ProtectedRoute";
import RoleBasedRedirect  from "@/features/auth/components/RoleBasedRedirect";

/* ============================================
   AUTH PAGES — not lazy (critical path)
============================================ */
import Login           from "@/features/auth/pages/Login";
import Register        from "@/features/auth/pages/Register";
import ForgotPassword  from "@/features/auth/pages/ForgotPassword";
import ErrorPage       from "@/pages/ErrorPage";

/* ============================================
   LAZY IMPORTS — feature pages
============================================ */

// ── User pages ────────────────────────────────
const HomePage             = lazy(() => import("@/features/home/pages/HomePage"));
const PlacesListPage       = lazy(() => import("../features/places/pages/Placeslistpage"));
const PlaceDetailPage      = lazy(() => import("../features/places/pages/Placedetailpage"));
const HotelsListPage      = lazy(() => import("@/features/hotels/pages/HotelsListPage"));
const HotelDetailPage      = lazy(() => import("@/features/hotels/pages/HotelDetailPage"));
const NearbyHotelPage = lazy(() => import("@/features/hotels/pages/NearbyHotelsPage"));
const JeepsListPage      = lazy(() => import("../features/jeeps/pages/JeepsListPage"));
const JeepDetailPage      = lazy(() => import("@/features/jeeps/pages/JeepDetailPage"));
const NearbyJeepsPage = lazy(() => import("@/features/jeeps/pages/NearbyJeepsPage"));
const LostFoundPage = lazy(() => import("../features/lostFound/pages/LostFoundPage"));
const LostReportDetailPage = lazy(
  () => import("../features/lostFound/pages/LostReportDetailPage"),
);
const FoundReportDetailPage = lazy(
  () => import("../features/lostFound/pages/FoundReportDetailPage"),
);
const ProfilePage = lazy(() => import("../features/profile/pages/ProfilePage"));
// ✅ SOS Pages
const SosPage = lazy(() => import('@/features/sos/pages/SosPage'))
const CreateSosPage = lazy(() => import('@/features/sos/pages/CreateSosPage'))
const SosDetailPage = lazy(() => import('@/features/sos/pages/SosDetailPage'))

// ✅ Messaging Pages
const ConversationsListPage = lazy(() => import('@/features/messaging/pages/ConversationsListPage'))
const ChatPage = lazy(() => import('@/features/messaging/pages/ChatPage'))

// ✅ Notifications Pages
const NotificationsPage = lazy(() => import('../features/notifications/pages/NotificationsPage'))


// ── Admin pages ───────────────────────────────
const AdminDashboard       = lazy(() => import("../features/dashboard/pages/AdminDashBoard"));
const AdminPlacesPage      = lazy(() => import("../features/places/pages/admin/Adminplacespage"));
const AdminPlaceDetailPage = lazy(() => import("@/features/places/pages/admin/AdminplacedetailPage"));
const AdminJeepsPage = lazy(
  () => import("../features/jeeps/pages/AdminJeepsPage"),
);
const AdminJeepDetailPage = lazy(
  () => import("@/features/jeeps/pages/AdminJeepDetailPage"),
);
const AdminJeepAuditPage = lazy(
  () => import("@/features/jeeps/pages/AdminJeepAuditPage"),
);
const AdminDriversPage = lazy(
  () => import("@/features/jeeps/pages/AdminDriversPage"),
);
const AdminDriverDetailPage = lazy(
  () => import("@/features/jeeps/pages/AdminDriverDetailPage"),
);
const AdminDriverAuditPage = lazy(
  () => import("@/features/jeeps/pages/AdminDriverAuditPage"),
);
const AdminHotelsPage = lazy(
  () => import("@/features/hotels/pages/AdminHotelsPage"),
);
const AdminHotelDetailPage = lazy(
  () => import("@/features/hotels/pages/AdminHotelDetailPage"),
);
const AdminHotelAuditPage = lazy(
  () => import("@/features/hotels/pages/AdminHotelAuditPage"),
);
const AdminLostFoundPage = lazy(
  () => import("../features/lostFound/pages/AdminLostFoundPage"),
);
const AdminLostReportDetailPage = lazy(
  () => import("../features/lostFound/pages/AdminLostReportDetailPage"),
);
const AdminFoundReportDetailPage = lazy(
  () => import("../features/lostFound/pages/AdminFoundReportDetailPage"),
);

const AdminUserListPage = lazy(
  () => import("../features/profile/pages/admin/UserListPage"),
);
const AdminUserDetailPage = lazy(
  () => import("../features/profile/pages/admin/UserDetailPage"),
);
const AdminAuditHistoryList = lazy(
  () => import("../features/profile/pages/admin/AuditHistoryListPage"),
);
const AdminSosListPage = lazy(
  () => import("@/features/sos/pages/AdminSosListPage"),
);
const AdminSosDetailPage = lazy(
  () => import("@/features/sos/pages/AdminSosDetailPage"),
);
import NotificationDetailPage from "@/features/notifications/pages/NotificationDetailPage";

// Inside user routes children:

const AdminBroadcastPage = lazy(() => import('@/features/notifications/pages/AdminBroadcastPage'))
const AdminNotificationsPage = lazy(() => import('@/features/notifications/pages/AdminNotificationsPage'))


// ── Superadmin pages ──────────────────────────
const SuperadminDashboard  = lazy(() => import("../features/dashboard/pages/SuperAdminDashBoard"));

       

/* ============================================
   SUSPENSE FALLBACK
============================================ */
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}

function Lazy({ children }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

/* ============================================
   ROUTES DEFINITION
============================================ */
export const routes = [
  /* ==============================
     PUBLIC AUTH ROUTES
  ============================== */
  {
    path: "/auth",
    element: <AuthLayout />,
    children: [
      { path: "login", element: <Login /> },
      { path: "signup", element: <Register /> },
      { path: "forgot-password", element: <ForgotPassword /> },
    ],
  },

  /* ==============================
     ROOT REDIRECT
  ============================== */
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <RoleBasedRedirect />
      </ProtectedRoute>
    ),
  },

  /* ==============================
     USER ROUTES  (role: user)
     All user pages are children of /home
     Path becomes: /home, /home/places, /home/places/:placeId etc.
  ============================== */
  {
    path: "/home",
    element: (
      <ProtectedRoute requiredRole={["user"]}>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: (
          <Lazy>
            <HomePage />
          </Lazy>
        ),
      },

      // Places
      {
        path: "places",
        element: (
          <Lazy>
            <PlacesListPage />
          </Lazy>
        ),
      },
      {
        path: "places/:placeId",
        element: (
          <Lazy>
            <PlaceDetailPage />
          </Lazy>
        ),
      },
      {
        path: "places/:placeId/hotels",
        element: (
          <Lazy>
            <NearbyHotelPage />
          </Lazy>
        ),
      },
      // jeeps
      {
        path: "jeeps",
        element: (
          <Lazy>
            <JeepsListPage />
          </Lazy>
        ),
      },
      {
        path: "jeeps/:jeepId",
        element: (
          <Lazy>
            <JeepDetailPage />
          </Lazy>
        ),
      },
      {
        path: "places/:placeId/jeeps",
        element: (
          <Lazy>
            <NearbyJeepsPage />
          </Lazy>
        ),
      },
      {
        path: "hotels",
        element: (
          <Lazy>
            <HotelsListPage />
          </Lazy>
        ),
      },
      {
        path: "hotels/:hotelId",
        element: (
          <Lazy>
            <HotelDetailPage />
          </Lazy>
        ),
      },
      // lost-found
      {
        path: "lost-found",
        element: (
          <Lazy>
            <LostFoundPage />
          </Lazy>
        ),
      },
      {
        path: "lost-found/lost/:reportId",
        element: (
          <Lazy>
            <LostReportDetailPage />
          </Lazy>
        ),
      },
      {
        path: "lost-found/found/:reportId",
        element: (
          <Lazy>
            <FoundReportDetailPage />
          </Lazy>
        ),
      },
      // Add to user routes (inside /home children)
      {
        path: "profile",
        element: (
          <Lazy>
            <ProfilePage />
          </Lazy>
        ),
      },
      // sos
      {
        path: "sos",
        element: (
          <Lazy>
            <SosPage />
          </Lazy>
        ),
      },
      {
        path: "sos/create",
        element: (
          <Lazy>
            <CreateSosPage />
          </Lazy>
        ),
      },
      {
        path: "sos/:sosId",
        element: (
          <Lazy>
            <SosDetailPage />
          </Lazy>
        ),
      },
      // messaging
      {
        path: "messages",
        element: (
          <Lazy>
            <ConversationsListPage />
          </Lazy>
        ),
      },
      // Inside user routes (/home children)
      {
        path: "messages/:sosId",
        element: (
          <Lazy>
            <ChatPage />
          </Lazy>
        ),
      },
      // Notification routes
      {
        path: "notifications",
        element: (
          <Lazy>
            <NotificationsPage />
          </Lazy>
        ),
      },
      {
        path: "notifications/:notificationId",
        element: (
          <Lazy>
            <NotificationDetailPage />
          </Lazy>
        ),
      },
    ],
  },

  /* ==============================
     ADMIN + POLICE ROUTES
     (role: admin | police)
     All admin pages are children of /admin
     Path becomes: /admin, /admin/places, /admin/places/:placeId etc.
  ============================== */
  {
    path: "/admin",
    element: (
      <ProtectedRoute requiredRole={["admin", "superadmin", "police"]}>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: (
          <Lazy>
            <AdminDashboard />
          </Lazy>
        ),
      },

      // Places
      {
        path: "places",
        element: (
          <Lazy>
            <AdminPlacesPage />
          </Lazy>
        ),
      },
      {
        path: "places/:placeId",
        element: (
          <Lazy>
            <AdminPlaceDetailPage />
          </Lazy>
        ),
      },
      {
        path: "hotels",
        element: (
          <Lazy>
            <AdminHotelsPage />
          </Lazy>
        ),
      },
      {
        path: "hotels/:hotelId",
        element: (
          <Lazy>
            <AdminHotelDetailPage />
          </Lazy>
        ),
      },
      {
        path: "hotels/:hotelId/audit",
        element: (
          <Lazy>
            <AdminHotelAuditPage />
          </Lazy>
        ),
      },
      // admin
      {
        path: "jeeps",
        element: (
          <Lazy>
            <AdminJeepsPage />
          </Lazy>
        ),
      },
      {
        path: "jeeps/:jeepId",
        element: (
          <Lazy>
            <AdminJeepDetailPage />
          </Lazy>
        ),
      },
      {
        path: "jeeps/:jeepId/audit",
        element: (
          <Lazy>
            <AdminJeepAuditPage />
          </Lazy>
        ),
      },
      // driv
      {
        path: "jeep-drivers",
        element: (
          <Lazy>
            <AdminDriversPage />
          </Lazy>
        ),
      },
      {
        path: "jeep-drivers/:driverId",
        element: (
          <Lazy>
            <AdminDriverDetailPage />
          </Lazy>
        ),
      },
      {
        path: "jeep-drivers/:driverId/audit",
        element: (
          <Lazy>
            <AdminDriverAuditPage />
          </Lazy>
        ),
      },
      // lost-found
      {
        path: "lost-found",
        element: (
          <Lazy>
            <AdminLostFoundPage />
          </Lazy>
        ),
      },
      {
        path: "lost-found/lost/:reportId",
        element: (
          <Lazy>
            <AdminLostReportDetailPage />
          </Lazy>
        ),
      },
      {
        path: "lost-found/found/:reportId",
        element: (
          <Lazy>
            <AdminFoundReportDetailPage />
          </Lazy>
        ),
      },
      // Add to admin routes (inside /admin children)
      {
        path: "users",
        element: (
          <Lazy>
            <AdminUserListPage />
          </Lazy>
        ),
      },
      {
        path: "users/:userId",
        element: (
          <Lazy>
            <AdminUserDetailPage />
          </Lazy>
        ),
      },
      {
        path: "users/:userId/audit",
        element: (
          <Lazy>
            <AdminAuditHistoryList />
          </Lazy>
        ),
      },
      {
        path: "profile",
        element: (
          <Lazy>
            <ProfilePage />
          </Lazy>
        ),
      },
      {
        path: "sos",
        element: (
          <Lazy>
            <AdminSosListPage />
          </Lazy>
        ),
      },

      {
        path: "sos/:sosId", // lowercase sosId
        element: (
          <Lazy>
            <AdminSosDetailPage />
          </Lazy>
        ),
      },
      {
        path: "notifications",
        element: (
          <Lazy>
            <AdminNotificationsPage />
          </Lazy>
        ),
      },
      {
        path: "broadcast",
        element: (
          <Lazy>
            <AdminBroadcastPage />
          </Lazy>
        ),
      },
      {
        path: "notifications/:notificationId",
        element: (
          <Lazy>
            <NotificationDetailPage />
          </Lazy>
        ),
      },
      // Inside user routes (/home children)
      {
        path: "messages",
        element: (
          <Lazy>
            <ConversationsListPage />
          </Lazy>
        ),
      },
      // Inside user routes (/home children)
      {
        path: "messages/:sosId",
        element: (
          <Lazy>
            <ChatPage />
          </Lazy>
        ),
      },
    ],
  },

  /* ==============================
     SUPERADMIN ONLY ROUTES
     (role: superadmin)
     Path becomes: /superadmin, /superadmin/places, etc.
  ============================== */
  {
    path: "/superadmin",
    element: (
      <ProtectedRoute requiredRole={["superadmin"]}>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: (
          <Lazy>
            <SuperadminDashboard />
          </Lazy>
        ),
      },

      // Places
      {
        path: "places",
        element: (
          <Lazy>
            <AdminPlacesPage />
          </Lazy>
        ),
      },
      {
        path: "places/:placeId",
        element: (
          <Lazy>
            <AdminPlaceDetailPage />
          </Lazy>
        ),
      },
      {
        path: "hotels",
        element: (
          <Lazy>
            <AdminHotelsPage />
          </Lazy>
        ),
      },
      {
        path: "hotels/:hotelId",
        element: (
          <Lazy>
            <AdminHotelDetailPage />
          </Lazy>
        ),
      },
      {
        path: "hotels/:hotelId/audit",
        element: (
          <Lazy>
            <AdminHotelAuditPage />
          </Lazy>
        ),
      },
      {
        path: "jeeps",
        element: (
          <Lazy>
            <AdminJeepsPage />
          </Lazy>
        ),
      },
      {
        path: "jeeps/:jeepId",
        element: (
          <Lazy>
            <AdminJeepDetailPage />
          </Lazy>
        ),
      },
      {
        path: "jeeps/:jeepId/audit",
        element: (
          <Lazy>
            <AdminJeepAuditPage />
          </Lazy>
        ),
      },
      // admin
      {
        path: "jeep-drivers",
        element: (
          <Lazy>
            <AdminDriversPage />
          </Lazy>
        ),
      },
      {
        path: "jeep-drivers/:driverId",
        element: (
          <Lazy>
            <AdminDriverDetailPage />
          </Lazy>
        ),
      },
      {
        path: "jeep-drivers/:driverId/audit",
        element: (
          <Lazy>
            <AdminDriverAuditPage />
          </Lazy>
        ),
      },
      {
        path: "lost-found",
        element: (
          <Lazy>
            <AdminLostFoundPage />
          </Lazy>
        ),
      },
      {
        path: "lost-found/lost/:reportId",
        element: (
          <Lazy>
            <AdminLostReportDetailPage />
          </Lazy>
        ),
      },
      {
        path: "lost-found/found/:reportId",
        element: (
          <Lazy>
            <AdminFoundReportDetailPage />
          </Lazy>
        ),
      },
      {
        path: "users",
        element: (
          <Lazy>
            <AdminUserListPage />
          </Lazy>
        ),
      },
      {
        path: "users/:userId",
        element: (
          <Lazy>
            <AdminUserDetailPage />
          </Lazy>
        ),
      },
      {
        path: "users/:userId/audit",
        element: (
          <Lazy>
            <AdminAuditHistoryList />
          </Lazy>
        ),
      },
      {
        path: "profile",
        element: (
          <Lazy>
            <ProfilePage />
          </Lazy>
        ),
      },
      {
        path: "sos",
        element: (
          <Lazy>
            <AdminSosListPage />
          </Lazy>
        ),
      },

      {
        path: "sos/:Id",
        element: (
          <Lazy>
            <AdminSosDetailPage />
          </Lazy>
        ),
      },
      {
        path: "notifications",
        element: (
          <Lazy>
            <AdminNotificationsPage />
          </Lazy>
        ),
      },
      {
        path: "broadcast",
        element: (
          <Lazy>
            <AdminBroadcastPage />
          </Lazy>
        ),
      },
      {
        path: "notifications/:notificationId",
        element: (
          <Lazy>
            <NotificationDetailPage />
          </Lazy>
        ),
      },
      {
        path: "messages",
        element: (
          <Lazy>
            <ConversationsListPage />
          </Lazy>
        ),
      },
      // Inside user routes (/home children)
      {
        path: "messages/:sosId",
        element: (
          <Lazy>
            <ChatPage />
          </Lazy>
        ),
      },

      // Uncomment as pages are built:
      // { path: "hotels",            element: <Lazy><AdminHotelsPage /></Lazy> },
      // { path: "hotels/:id",        element: <Lazy><AdminHotelsPage /></Lazy> },
      // { path: "jeeps",             element: <Lazy><AdminJeepsPage /></Lazy> },
      // { path: "jeeps/:id",         element: <Lazy><AdminJeepsPage /></Lazy> },
      // { path: "lost-found",        element: <Lazy><AdminLostFoundPage /></Lazy> },
      // { path: "sos",               element: <Lazy><AdminSosPage /></Lazy> },
      // { path: "users",             element: <Lazy><AdminUsersPage /></Lazy> },
      // { path: "notifications",     element: <Lazy><AdminNotificationsPage /></Lazy> },
      // { path: "analytics",         element: <Lazy><AnalyticsPage /></Lazy> },
    ],
  },

  /* ==============================
     ERROR / FALLBACK ROUTES
  ============================== */
  {
    path: "/unauthorized",
    element: (
      <ErrorPage
        status={403}
        title="Access Denied"
        message="You don't have permission to view this page."
        onBack={() => window.history.back()}
      />
    ),
  },
  {
    path: "*",
    element: (
      <ErrorPage
        status={404}
        title="Page Not Found"
        message="The page you're looking for doesn't exist."
        onBack={() => window.history.back()}
      />
    ),
  },
];