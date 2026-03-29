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
import { useNavigate } from "@tanstack/react-router";
import {
  ChevronRight,
  DollarSign,
  MapPin,
  Pencil,
  Tag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { ProjectListing } from "../../backend";
import { ProjectCategory, ProjectStatus } from "../../backend";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useDeleteProject } from "../../hooks/useQueries";
import StatusBadge from "./StatusBadge";

const categoryLabels: Record<string, string> = {
  [ProjectCategory.renovation]: "Renovation",
  [ProjectCategory.newBuild]: "New Build",
  [ProjectCategory.interior]: "Interior",
  [ProjectCategory.exterior]: "Exterior",
};

interface ProjectCardProps {
  project: ProjectListing;
  showActions?: boolean;
  onEdit?: (project: ProjectListing) => void;
}

export default function ProjectCard({
  project,
  showActions = false,
  onEdit,
}: ProjectCardProps) {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { mutateAsync: deleteProject, isPending: isDeleting } =
    useDeleteProject();

  const isOwner =
    identity?.getPrincipal().toString() === project.client.toString();

  const handleDelete = async () => {
    try {
      await deleteProject(project.id);
      toast.success("Project deleted successfully");
    } catch {
      toast.error("Failed to delete project");
    }
  };

  return (
    <div className="glass-card rounded-2xl p-5 hover:border-purple-700/50 transition-all duration-200 group">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold text-base leading-snug truncate">
            {project.title}
          </h3>
          <div className="flex items-center gap-1.5 mt-1 text-muted-foreground text-xs">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">{project.location}</span>
          </div>
        </div>
        <StatusBadge status={project.status} />
      </div>

      <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 mb-4">
        {project.description}
      </p>

      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <DollarSign className="w-3.5 h-3.5 text-purple-400" />
          <span>
            ₹{Number(project.budgetRange[0]).toLocaleString()} – ₹
            {Number(project.budgetRange[1]).toLocaleString()}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          <Tag className="w-3.5 h-3.5 text-purple-400" />
          <span className="text-purple-300 bg-purple-700/20 px-2 py-0.5 rounded-full">
            {categoryLabels[project.category] || project.category}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          onClick={() =>
            navigate({
              to: "/projects/$projectId",
              params: { projectId: project.id.toString() },
            })
          }
          size="sm"
          className="flex-1 bg-purple-700/20 hover:bg-purple-700/40 text-purple-300 border border-purple-700/30 rounded-lg text-xs font-medium"
          variant="ghost"
        >
          View Details
          <ChevronRight className="w-3.5 h-3.5 ml-1" />
        </Button>

        {showActions && isOwner && (
          <>
            {onEdit && project.status === ProjectStatus.open && (
              <Button
                onClick={() => onEdit(project)}
                size="sm"
                variant="ghost"
                className="text-muted-foreground hover:text-foreground hover:bg-purple-700/20 rounded-lg"
              >
                <Pencil className="w-4 h-4" />
              </Button>
            )}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10 rounded-lg"
                  disabled={isDeleting}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-[#0f0a1a] border-purple-700/30 text-foreground">
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Project</AlertDialogTitle>
                  <AlertDialogDescription className="text-muted-foreground">
                    Are you sure you want to delete "{project.title}"? This
                    action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="bg-secondary border-purple-700/30 hover:bg-secondary/80">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    className="bg-destructive hover:bg-destructive/80 text-destructive-foreground"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}
      </div>
    </div>
  );
}
