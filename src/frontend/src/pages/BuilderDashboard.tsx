import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "@tanstack/react-router";
import {
  Bell,
  CheckCircle,
  Clock,
  FileText,
  FolderOpen,
  MessageSquare,
  XCircle,
} from "lucide-react";
import { ProjectStatus, QuoteStatus } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetConversations } from "../hooks/useMessages";
import { useUnreadCount } from "../hooks/useNotifications";
import { useGetMyQuotes, useGetProjectListings } from "../hooks/useQueries";
import { useGetCallerUserProfile } from "../hooks/useUserProfile";

export default function BuilderDashboard() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const principalStr = identity?.getPrincipal().toString();
  const { data: allProjects = [] } = useGetProjectListings();
  const { data: myQuotes = [] } = useGetMyQuotes(principalStr);
  const { data: conversations = [] } = useGetConversations();
  const _unreadNotifs = useUnreadCount();

  const openProjects = allProjects.filter(
    (p) => p.status === ProjectStatus.open,
  ).length;
  const pendingQuotes = myQuotes.filter(
    (q) => q.status === QuoteStatus.pending,
  ).length;
  const acceptedQuotes = myQuotes.filter(
    (q) => q.status === QuoteStatus.accepted,
  ).length;

  const stats = [
    {
      label: "Open Projects",
      value: openProjects,
      icon: FolderOpen,
      color: "text-purple-400",
    },
    {
      label: "My Quotes",
      value: myQuotes.length,
      icon: FileText,
      color: "text-yellow-400",
    },
    {
      label: "Accepted",
      value: acceptedQuotes,
      icon: CheckCircle,
      color: "text-green-400",
    },
    {
      label: "Messages",
      value: conversations.length,
      icon: MessageSquare,
      color: "text-blue-400",
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Header */}
      <div>
        <h1 className="font-display text-3xl font-bold">
          Welcome back,{" "}
          <span className="gradient-text">
            {userProfile?.name || "Builder"}
          </span>
          !
        </h1>
        <p className="text-muted-foreground mt-1">
          Find projects, submit quotes, and grow your business.
        </p>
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
          onClick={() => navigate({ to: "/projects" })}
          className="glass-card rounded-2xl p-6 text-left hover:border-purple-700/50 transition-all duration-200 group"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-700/20 flex items-center justify-center mb-4 group-hover:bg-purple-700/30 transition-colors">
            <FolderOpen className="w-6 h-6 text-purple-400" />
          </div>
          <h3 className="font-display font-semibold text-lg mb-1">
            Browse Projects
          </h3>
          <p className="text-muted-foreground text-sm">
            {openProjects} open projects available
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate({ to: "/my-quotes" })}
          className="glass-card rounded-2xl p-6 text-left hover:border-purple-700/50 transition-all duration-200 group"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-700/20 flex items-center justify-center mb-4 group-hover:bg-purple-700/30 transition-colors">
            <FileText className="w-6 h-6 text-purple-400" />
          </div>
          <h3 className="font-display font-semibold text-lg mb-1">My Quotes</h3>
          <p className="text-muted-foreground text-sm">
            {pendingQuotes} pending · {acceptedQuotes} accepted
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
      </div>

      {/* Recent Open Projects */}
      {allProjects.filter((p) => p.status === ProjectStatus.open).length >
        0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-semibold">
              Available Projects
            </h2>
            <button
              type="button"
              onClick={() => navigate({ to: "/projects" })}
              className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
            >
              View all →
            </button>
          </div>
          <div className="space-y-3">
            {allProjects
              .filter((p) => p.status === ProjectStatus.open)
              .slice(0, 3)
              .map((project) => (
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
                      {project.location} · ₹
                      {Number(project.budgetRange[0]).toLocaleString()} - ₹
                      {Number(project.budgetRange[1]).toLocaleString()}
                    </p>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full border bg-purple-700/30 text-purple-300 border-purple-700/40 font-medium">
                    Open
                  </span>
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
