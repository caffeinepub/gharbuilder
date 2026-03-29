import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "@tanstack/react-router";
import {
  Bell,
  CheckCircle,
  Clock,
  FolderOpen,
  MessageSquare,
  Plus,
  TrendingUp,
} from "lucide-react";
import { ProjectStatus } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetConversations } from "../hooks/useMessages";
import { useUnreadCount } from "../hooks/useNotifications";
import { useGetMyProjects } from "../hooks/useQueries";
import { useGetCallerUserProfile } from "../hooks/useUserProfile";

export default function ClientDashboard() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const principalStr = identity?.getPrincipal().toString();
  const { data: myProjects = [] } = useGetMyProjects(principalStr);
  const { data: conversations = [] } = useGetConversations();
  const unreadNotifs = useUnreadCount();

  const openProjects = myProjects.filter(
    (p) => p.status === ProjectStatus.open,
  ).length;
  const inProgressProjects = myProjects.filter(
    (p) => p.status === ProjectStatus.inProgress,
  ).length;
  const completedProjects = myProjects.filter(
    (p) => p.status === ProjectStatus.completed,
  ).length;

  const stats = [
    {
      label: "Total Projects",
      value: myProjects.length,
      icon: FolderOpen,
      color: "text-purple-400",
    },
    {
      label: "Open Projects",
      value: openProjects,
      icon: Clock,
      color: "text-yellow-400",
    },
    {
      label: "In Progress",
      value: inProgressProjects,
      icon: TrendingUp,
      color: "text-blue-400",
    },
    {
      label: "Completed",
      value: completedProjects,
      icon: CheckCircle,
      color: "text-green-400",
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">
            Welcome back,{" "}
            <span className="gradient-text">
              {userProfile?.name || "Client"}
            </span>
            !
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your construction projects and connect with builders.
          </p>
        </div>
        <Button
          onClick={() => navigate({ to: "/my-projects" })}
          className="bg-purple-700 hover:bg-purple-600 text-white rounded-xl glow-purple-sm flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Project
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card
            key={stat.label}
            className="bg-[#0f0a1a] border-purple-700/20 hover:border-purple-700/40 transition-colors"
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
                <span className="font-display text-2xl font-bold">
                  {stat.value}
                </span>
              </div>
              <p className="text-muted-foreground text-sm">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => navigate({ to: "/my-projects" })}
          className="glass-card rounded-2xl p-6 text-left hover:border-purple-700/50 transition-all duration-200 group"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-700/20 flex items-center justify-center mb-4 group-hover:bg-purple-700/30 transition-colors">
            <FolderOpen className="w-6 h-6 text-purple-400" />
          </div>
          <h3 className="font-display font-semibold text-lg mb-1">
            My Projects
          </h3>
          <p className="text-muted-foreground text-sm">
            View and manage all your construction projects
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate({ to: "/messages" })}
          className="glass-card rounded-2xl p-6 text-left hover:border-purple-700/50 transition-all duration-200 group"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-700/20 flex items-center justify-center mb-4 group-hover:bg-purple-700/30 transition-colors">
            <MessageSquare className="w-6 h-6 text-purple-400" />
          </div>
          <h3 className="font-display font-semibold text-lg mb-1">Messages</h3>
          <p className="text-muted-foreground text-sm">
            {conversations.length} active conversation
            {conversations.length !== 1 ? "s" : ""}
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate({ to: "/notifications" })}
          className="glass-card rounded-2xl p-6 text-left hover:border-purple-700/50 transition-all duration-200 group"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-700/20 flex items-center justify-center mb-4 group-hover:bg-purple-700/30 transition-colors">
            <Bell className="w-6 h-6 text-purple-400" />
          </div>
          <h3 className="font-display font-semibold text-lg mb-1">
            Notifications
          </h3>
          <p className="text-muted-foreground text-sm">
            {unreadNotifs > 0
              ? `${unreadNotifs} unread notification${unreadNotifs !== 1 ? "s" : ""}`
              : "All caught up!"}
          </p>
        </button>
      </div>

      {/* Recent Projects */}
      {myProjects.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-semibold">
              Recent Projects
            </h2>
            <button
              type="button"
              onClick={() => navigate({ to: "/my-projects" })}
              className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
            >
              View all →
            </button>
          </div>
          <div className="space-y-3">
            {myProjects.slice(0, 3).map((project) => (
              <button
                type="button"
                key={project.id.toString()}
                onClick={() =>
                  navigate({
                    to: "/projects/$projectId",
                    params: { projectId: project.id.toString() },
                  })
                }
                className="w-full glass-card rounded-xl p-4 text-left hover:border-purple-700/50 transition-all duration-200 flex items-center justify-between"
              >
                <div>
                  <h3 className="font-medium text-sm">{project.title}</h3>
                  <p className="text-muted-foreground text-xs mt-0.5">
                    {project.location}
                  </p>
                </div>
                <StatusBadge status={project.status} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: ProjectStatus }) {
  const config = {
    [ProjectStatus.open]: {
      label: "Open",
      className: "bg-purple-700/30 text-purple-300 border-purple-700/40",
    },
    [ProjectStatus.inProgress]: {
      label: "In Progress",
      className: "bg-blue-700/30 text-blue-300 border-blue-700/40",
    },
    [ProjectStatus.completed]: {
      label: "Completed",
      className: "bg-green-700/30 text-green-300 border-green-700/40",
    },
    [ProjectStatus.cancelled]: {
      label: "Cancelled",
      className: "bg-red-700/30 text-red-300 border-red-700/40",
    },
  };
  const c = config[status] || config[ProjectStatus.open];
  return (
    <span
      className={`text-xs px-2.5 py-1 rounded-full border font-medium ${c.className}`}
    >
      {c.label}
    </span>
  );
}
