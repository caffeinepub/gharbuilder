import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { FolderOpen, Search } from "lucide-react";
import { useState } from "react";
import { ProjectCategory, ProjectStatus } from "../backend";
import ProjectCard from "../components/projects/ProjectCard";
import { useGetProjectListings } from "../hooks/useQueries";

const categoryLabels: Record<string, string> = {
  all: "All Categories",
  [ProjectCategory.renovation]: "Renovation",
  [ProjectCategory.newBuild]: "New Build",
  [ProjectCategory.interior]: "Interior",
  [ProjectCategory.exterior]: "Exterior",
};

const statusLabels: Record<string, string> = {
  all: "All Status",
  [ProjectStatus.open]: "Open",
  [ProjectStatus.inProgress]: "In Progress",
  [ProjectStatus.completed]: "Completed",
};

export default function ProjectFeed() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const { data: projects = [], isLoading } = useGetProjectListings();

  const filtered = projects.filter((p) => {
    const matchSearch =
      !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || p.status === statusFilter;
    const matchCategory =
      categoryFilter === "all" || p.category === categoryFilter;
    return matchSearch && matchStatus && matchCategory;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold mb-1">
          Browse <span className="gradient-text">Projects</span>
        </h1>
        <p className="text-muted-foreground">
          Find construction projects and submit your quotes.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="pl-9 bg-[#0f0a1a] border-purple-700/30 focus:border-purple-500"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40 bg-[#0f0a1a] border-purple-700/30">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-[#0f0a1a] border-purple-700/30">
            {Object.entries(statusLabels).map(([v, l]) => (
              <SelectItem key={v} value={v}>
                {l}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-44 bg-[#0f0a1a] border-purple-700/30">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-[#0f0a1a] border-purple-700/30">
            {Object.entries(categoryLabels).map(([v, l]) => (
              <SelectItem key={v} value={v}>
                {l}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Results count */}
      {!isLoading && (
        <p className="text-muted-foreground text-sm">
          {filtered.length} project{filtered.length !== 1 ? "s" : ""} found
        </p>
      )}

      {/* Project Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }, (_, i) => i).map((i) => (
            <Skeleton key={i} className="h-52 rounded-2xl bg-purple-700/10" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-purple-700/20 flex items-center justify-center mb-4">
            <FolderOpen className="w-8 h-8 text-purple-400" />
          </div>
          <h3 className="font-display font-semibold text-lg mb-2">
            No projects found
          </h3>
          <p className="text-muted-foreground text-sm max-w-xs">
            {search || statusFilter !== "all" || categoryFilter !== "all"
              ? "Try adjusting your filters to find more projects."
              : "No projects have been posted yet. Check back soon!"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((project) => (
            <ProjectCard key={project.id.toString()} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
