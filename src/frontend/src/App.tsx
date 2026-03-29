import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
  useNavigate,
} from "@tanstack/react-router";
import { useEffect } from "react";
import ProfileSetupModal from "./components/auth/ProfileSetupModal";
import MainLayout from "./components/layout/MainLayout";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "./hooks/useUserProfile";
import AdminDashboard from "./pages/AdminDashboard";
import BuilderDashboard from "./pages/BuilderDashboard";
import ClientDashboard from "./pages/ClientDashboard";
import Conversations from "./pages/Conversations";
import Landing from "./pages/Landing";
import LanguageSelect from "./pages/LanguageSelect";
import Login from "./pages/Login";
import MessageThread from "./pages/MessageThread";
import MyProjects from "./pages/MyProjects";
import MyQuotes from "./pages/MyQuotes";
import Notifications from "./pages/Notifications";
import ProjectDetail from "./pages/ProjectDetail";
import ProjectFeed from "./pages/ProjectFeed";
import Register from "./pages/Register";

// Root layout
function RootLayout() {
  const { identity, isInitializing } = useInternetIdentity();
  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched,
  } = useGetCallerUserProfile();

  const navigate = useNavigate();

  const isAuthenticated = !!identity;
  const showProfileSetup =
    isAuthenticated && !profileLoading && isFetched && userProfile === null;

  // Redirect to language selection if no language is stored
  const hasLanguage = !!localStorage.getItem("gharbuilder_language");

  useEffect(() => {
    if (!hasLanguage) {
      navigate({ to: "/select-language" });
    }
  }, [hasLanguage, navigate]);

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-[#080810] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-purple-700 border-t-transparent animate-spin" />
          <p className="text-muted-foreground text-sm">
            Loading GharBuilder...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Outlet />
      {showProfileSetup && <ProfileSetupModal />}
      <Toaster theme="dark" />
    </>
  );
}

// Authenticated layout wrapper
function AuthenticatedLayout() {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();

  useEffect(() => {
    if (!identity) {
      navigate({ to: "/" });
    }
  }, [identity, navigate]);

  if (!identity) return null;

  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
}

// Route definitions
const rootRoute = createRootRoute({ component: RootLayout });

const selectLanguageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/select-language",
  component: LanguageSelect,
});

const landingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Landing,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: Login,
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/register",
  component: Register,
});

const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "auth",
  component: AuthenticatedLayout,
});

const dashboardRoute = createRoute({
  getParentRoute: () => authRoute,
  path: "/dashboard",
  component: DashboardRouter,
});

const projectFeedRoute = createRoute({
  getParentRoute: () => authRoute,
  path: "/projects",
  component: ProjectFeed,
});

const projectDetailRoute = createRoute({
  getParentRoute: () => authRoute,
  path: "/projects/$projectId",
  component: ProjectDetail,
});

const myProjectsRoute = createRoute({
  getParentRoute: () => authRoute,
  path: "/my-projects",
  component: MyProjects,
});

const myQuotesRoute = createRoute({
  getParentRoute: () => authRoute,
  path: "/my-quotes",
  component: MyQuotes,
});

const conversationsRoute = createRoute({
  getParentRoute: () => authRoute,
  path: "/messages",
  component: Conversations,
});

const messageThreadRoute = createRoute({
  getParentRoute: () => authRoute,
  path: "/messages/$conversationId",
  component: MessageThread,
});

const notificationsRoute = createRoute({
  getParentRoute: () => authRoute,
  path: "/notifications",
  component: Notifications,
});

const adminRoute = createRoute({
  getParentRoute: () => authRoute,
  path: "/admin",
  component: AdminDashboard,
});

function DashboardRouter() {
  const { data: userProfile } = useGetCallerUserProfile();
  if (!userProfile) return null;
  if (userProfile.role === "admin") return <AdminDashboard />;
  if (userProfile.role === "user") {
    return <ClientDashboard />;
  }
  return <BuilderDashboard />;
}

const routeTree = rootRoute.addChildren([
  selectLanguageRoute,
  landingRoute,
  loginRoute,
  registerRoute,
  authRoute.addChildren([
    dashboardRoute,
    projectFeedRoute,
    projectDetailRoute,
    myProjectsRoute,
    myQuotesRoute,
    conversationsRoute,
    messageThreadRoute,
    notificationsRoute,
    adminRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
