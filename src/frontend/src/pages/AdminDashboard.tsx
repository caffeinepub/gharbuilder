import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Principal } from "@dfinity/principal";
import { useNavigate } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import {
  FileText,
  FolderOpen,
  Shield,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { ProjectStatus } from "../backend";
import {
  useActivateUser,
  useAdminDeleteProject,
  useDeactivateUser,
  useGetAllProjectsAdmin,
  useGetAllUsers,
  useGetPlatformStats,
  useIsCallerAdmin,
} from "../hooks/useAdmin";

const statusConfig = {
  [ProjectStatus.open]: { label: "Open", className: "text-purple-300" },
  [ProjectStatus.inProgress]: {
    label: "In Progress",
    className: "text-blue-300",
  },
  [ProjectStatus.completed]: {
    label: "Completed",
    className: "text-green-300",
  },
  [ProjectStatus.cancelled]: { label: "Cancelled", className: "text-red-300" },
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const { data: stats } = useGetPlatformStats();
  const { data: users = [], isLoading: usersLoading } = useGetAllUsers();
  const { data: projects = [], isLoading: projectsLoading } =
    useGetAllProjectsAdmin();
  const { mutateAsync: activateUser, isPending: isActivating } =
    useActivateUser();
  const { mutateAsync: deactivateUser, isPending: isDeactivating } =
    useDeactivateUser();
  const { mutateAsync: deleteProject, isPending: isDeletingProject } =
    useAdminDeleteProject();

  if (adminLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-2 border-purple-700 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-700/20 flex items-center justify-center mb-4">
          <Shield className="w-8 h-8 text-red-400" />
        </div>
        <h2 className="font-display text-2xl font-bold mb-2">Access Denied</h2>
        <p className="text-muted-foreground mb-6">
          You don't have permission to access the admin panel.
        </p>
        <Button
          onClick={() => navigate({ to: "/dashboard" })}
          className="bg-purple-700 hover:bg-purple-600 text-white rounded-xl"
        >
          Go to Dashboard
        </Button>
      </div>
    );
  }

  const handleActivate = async (principal: Principal) => {
    try {
      await activateUser(principal);
      toast.success("User activated");
    } catch {
      toast.error("Failed to activate user");
    }
  };

  const handleDeactivate = async (principal: Principal) => {
    try {
      await deactivateUser(principal);
      toast.success("User deactivated");
    } catch {
      toast.error("Failed to deactivate user");
    }
  };

  const handleDeleteProject = async (projectId: bigint) => {
    try {
      await deleteProject(projectId);
      toast.success("Project deleted");
    } catch {
      toast.error("Failed to delete project");
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold flex items-center gap-3">
          <Shield className="w-8 h-8 text-purple-400" />
          <span className="gradient-text">Admin Panel</span>
        </h1>
        <p className="text-muted-foreground mt-1">
          Platform management and statistics.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-700/20 flex items-center justify-center">
            <Users className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <div className="font-display text-3xl font-bold gradient-text">
              {stats ? Number(stats.totalUsers) : "—"}
            </div>
            <div className="text-muted-foreground text-sm">Total Users</div>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-700/20 flex items-center justify-center">
            <FolderOpen className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <div className="font-display text-3xl font-bold gradient-text">
              {stats ? Number(stats.totalProjects) : "—"}
            </div>
            <div className="text-muted-foreground text-sm">Total Projects</div>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-700/20 flex items-center justify-center">
            <FileText className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <div className="font-display text-3xl font-bold gradient-text">
              {stats ? Number(stats.totalQuotes) : "—"}
            </div>
            <div className="text-muted-foreground text-sm">Total Quotes</div>
          </div>
        </div>
      </div>

      {/* Management Tabs */}
      <Tabs defaultValue="users" className="space-y-4">
        <TabsList className="bg-[#0f0a1a] border border-purple-700/20">
          <TabsTrigger
            value="users"
            className="data-[state=active]:bg-purple-700/30 data-[state=active]:text-purple-300"
          >
            Users ({users.length})
          </TabsTrigger>
          <TabsTrigger
            value="projects"
            className="data-[state=active]:bg-purple-700/30 data-[state=active]:text-purple-300"
          >
            Projects ({projects.length})
          </TabsTrigger>
        </TabsList>

        {/* Users Tab */}
        <TabsContent value="users">
          <div className="glass-card rounded-2xl overflow-hidden">
            {usersLoading ? (
              <div className="p-6 space-y-3">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 bg-purple-700/10" />
                ))}
              </div>
            ) : users.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">
                No users registered yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-purple-700/20 hover:bg-transparent">
                      <TableHead className="text-muted-foreground">
                        Name
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Principal
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Role
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Status
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Joined
                      </TableHead>
                      <TableHead className="text-muted-foreground text-right">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map(([principal, profile]) => (
                      <TableRow
                        key={principal.toString()}
                        className="border-purple-700/10 hover:bg-purple-700/5"
                      >
                        <TableCell className="font-medium">
                          {profile.name}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {principal.toString().slice(0, 16)}...
                        </TableCell>
                        <TableCell>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-purple-700/20 text-purple-300 capitalize">
                            {profile.role}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`text-xs font-medium ${profile.isActive ? "text-green-400" : "text-red-400"}`}
                          >
                            {profile.isActive ? "Active" : "Inactive"}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-xs">
                          {formatDistanceToNow(
                            new Date(Number(profile.createdAt) / 1_000_000),
                            { addSuffix: true },
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {profile.isActive ? (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeactivate(principal)}
                              disabled={isDeactivating}
                              className="text-red-400 hover:text-red-300 hover:bg-red-700/10 text-xs"
                            >
                              <UserX className="w-3.5 h-3.5 mr-1" />
                              Deactivate
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleActivate(principal)}
                              disabled={isActivating}
                              className="text-green-400 hover:text-green-300 hover:bg-green-700/10 text-xs"
                            >
                              <UserCheck className="w-3.5 h-3.5 mr-1" />
                              Activate
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Projects Tab */}
        <TabsContent value="projects">
          <div className="glass-card rounded-2xl overflow-hidden">
            {projectsLoading ? (
              <div className="p-6 space-y-3">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 bg-purple-700/10" />
                ))}
              </div>
            ) : projects.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">
                No projects posted yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-purple-700/20 hover:bg-transparent">
                      <TableHead className="text-muted-foreground">
                        ID
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Title
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Client
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Status
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Created
                      </TableHead>
                      <TableHead className="text-muted-foreground text-right">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {projects.map((project) => {
                      const sc =
                        statusConfig[project.status] ||
                        statusConfig[ProjectStatus.open];
                      return (
                        <TableRow
                          key={project.id.toString()}
                          className="border-purple-700/10 hover:bg-purple-700/5"
                        >
                          <TableCell className="text-muted-foreground text-xs font-mono">
                            #{project.id.toString()}
                          </TableCell>
                          <TableCell className="font-medium max-w-48 truncate">
                            {project.title}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {project.client.toString().slice(0, 12)}...
                          </TableCell>
                          <TableCell>
                            <span
                              className={`text-xs font-medium ${sc.className}`}
                            >
                              {sc.label}
                            </span>
                          </TableCell>
                          <TableCell className="text-muted-foreground text-xs">
                            {formatDistanceToNow(
                              new Date(Number(project.createdAt) / 1_000_000),
                              { addSuffix: true },
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  disabled={isDeletingProject}
                                  className="text-destructive hover:text-destructive hover:bg-destructive/10 text-xs"
                                >
                                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                                  Delete
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="bg-[#0f0a1a] border-purple-700/30 text-foreground">
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Delete Project
                                  </AlertDialogTitle>
                                  <AlertDialogDescription className="text-muted-foreground">
                                    Are you sure you want to delete "
                                    {project.title}"? This cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel className="bg-secondary border-purple-700/30">
                                    Cancel
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() =>
                                      handleDeleteProject(project.id)
                                    }
                                    className="bg-destructive hover:bg-destructive/80 text-destructive-foreground"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
