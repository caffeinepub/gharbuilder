import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Plus } from "lucide-react";
import { useState } from "react";
import type { ProjectListing } from "../backend";
import CreateProjectForm from "../components/projects/CreateProjectForm";
import EditProjectForm from "../components/projects/EditProjectForm";
import ProjectCard from "../components/projects/ProjectCard";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetMyProjects } from "../hooks/useQueries";

export default function MyProjects() {
  const { identity } = useInternetIdentity();
  const principalStr = identity?.getPrincipal().toString();
  const { data: projects = [], isLoading } = useGetMyProjects(principalStr);

  const [showCreate, setShowCreate] = useState(false);
  const [editProject, setEditProject] = useState<ProjectListing | null>(null);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">
            My <span className="gradient-text">Projects</span>
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your construction project listings.
          </p>
        </div>
        <Button
          onClick={() => setShowCreate(true)}
          className="bg-purple-700 hover:bg-purple-600 text-white rounded-xl glow-purple-sm flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Project
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-52 rounded-2xl bg-purple-700/10" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-purple-700/20 flex items-center justify-center mb-4">
            <Building2 className="w-8 h-8 text-purple-400" />
          </div>
          <h3 className="font-display font-semibold text-lg mb-2">
            No projects yet
          </h3>
          <p className="text-muted-foreground text-sm max-w-xs mb-6">
            Post your first construction project and start receiving quotes from
            builders.
          </p>
          <Button
            onClick={() => setShowCreate(true)}
            className="bg-purple-700 hover:bg-purple-600 text-white rounded-xl glow-purple-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Your First Project
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <ProjectCard
              key={project.id.toString()}
              project={project}
              showActions
              onEdit={(p) => setEditProject(p)}
            />
          ))}
        </div>
      )}

      {/* Create Project Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="bg-[#0f0a1a] border-purple-700/30 text-foreground max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display gradient-text">
              Create New Project
            </DialogTitle>
          </DialogHeader>
          <CreateProjectForm
            onSuccess={() => setShowCreate(false)}
            onCancel={() => setShowCreate(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Project Dialog */}
      <Dialog
        open={!!editProject}
        onOpenChange={(open) => {
          if (!open) setEditProject(null);
        }}
      >
        <DialogContent className="bg-[#0f0a1a] border-purple-700/30 text-foreground max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display gradient-text">
              Edit Project
            </DialogTitle>
          </DialogHeader>
          {editProject && (
            <EditProjectForm
              project={editProject}
              onSuccess={() => setEditProject(null)}
              onCancel={() => setEditProject(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
