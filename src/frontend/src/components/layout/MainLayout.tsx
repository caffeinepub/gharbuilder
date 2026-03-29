import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Building2,
  ChevronDown,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Shield,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { useIsCallerAdmin } from "../../hooks/useAdmin";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "../../hooks/useUserProfile";
import NotificationBell from "../notifications/NotificationBell";

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const routerState = useRouterState();
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: isAdmin } = useIsCallerAdmin();

  const currentPath = routerState.location.pathname;

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    navigate({ to: "/" });
  };

  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/projects", label: "Projects", icon: FolderOpen },
    ...(userProfile?.role === "user"
      ? [{ path: "/my-projects", label: "My Projects", icon: Building2 }]
      : []),
    ...(userProfile?.role === "user"
      ? [{ path: "/my-quotes", label: "My Quotes", icon: FileText }]
      : []),
    { path: "/messages", label: "Messages", icon: MessageSquare },
    { path: "/notifications", label: "Notifications", icon: Bell },
    ...(isAdmin ? [{ path: "/admin", label: "Admin", icon: Shield }] : []),
  ];

  const isActive = (path: string) =>
    currentPath === path || currentPath.startsWith(`${path}/`);

  return (
    <div className="min-h-screen bg-[#080810] flex flex-col">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#080810]/90 backdrop-blur-md border-b border-purple-700/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          {/* Logo */}
          <button
            type="button"
            onClick={() => navigate({ to: "/dashboard" })}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <img
              src="/assets/generated/gharbuilder-logo.dim_256x256.png"
              alt="GharBuilder"
              className="w-8 h-8 rounded-lg"
            />
            <span className="font-display font-bold text-lg gradient-text hidden sm:block">
              GharBuilder
            </span>
          </button>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                type="button"
                key={item.path}
                onClick={() => navigate({ to: item.path as "/" })}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive(item.path)
                    ? "bg-purple-700/30 text-purple-300"
                    : "text-muted-foreground hover:text-foreground hover:bg-purple-700/10"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <NotificationBell />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground hover:bg-purple-700/20 px-3"
                >
                  <div className="w-7 h-7 rounded-full bg-purple-700/40 flex items-center justify-center">
                    <User className="w-4 h-4 text-purple-300" />
                  </div>
                  <span className="hidden sm:block text-sm font-medium max-w-24 truncate">
                    {userProfile?.name || "Profile"}
                  </span>
                  <ChevronDown className="w-4 h-4 hidden sm:block" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-[#0f0a1a] border-purple-700/30 text-foreground w-48"
              >
                <div className="px-3 py-2 border-b border-purple-700/20">
                  <p className="font-medium text-sm truncate">
                    {userProfile?.name || "User"}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {userProfile?.role || "user"}
                  </p>
                </div>
                <DropdownMenuItem
                  onClick={() => navigate({ to: "/dashboard" })}
                  className="hover:bg-purple-700/20 cursor-pointer"
                >
                  <LayoutDashboard className="w-4 h-4 mr-2" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-purple-700/20" />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="hover:bg-destructive/20 text-destructive cursor-pointer"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile menu toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-muted-foreground hover:text-foreground"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-purple-700/20 bg-[#080810]/95 px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <button
                type="button"
                key={item.path}
                onClick={() => {
                  navigate({ to: item.path as "/" });
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive(item.path)
                    ? "bg-purple-700/30 text-purple-300"
                    : "text-muted-foreground hover:text-foreground hover:bg-purple-700/10"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1 pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">{children}</div>
      </main>

      {/* Footer */}
      <footer className="border-t border-purple-700/20 py-4 px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <img
              src="/assets/generated/gharbuilder-logo.dim_256x256.png"
              alt="GharBuilder"
              className="w-5 h-5 rounded"
            />
            <span className="text-xs text-muted-foreground">
              GharBuilder Construction Marketplace
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Built with{" "}
            <span className="text-purple-400">♥</span> using{" "}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
