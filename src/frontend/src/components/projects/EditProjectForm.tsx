import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";
import { ProjectCategory } from "../../backend";
import type { ProjectListing } from "../../backend";
import { useEditProject } from "../../hooks/useQueries";

interface EditProjectFormProps {
  project: ProjectListing;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function EditProjectForm({
  project,
  onSuccess,
  onCancel,
}: EditProjectFormProps) {
  const [title, setTitle] = useState(project.title);
  const [description, setDescription] = useState(project.description);
  const [location, setLocation] = useState(project.location);
  const [budgetMin, setBudgetMin] = useState(project.budgetRange[0].toString());
  const [budgetMax, setBudgetMax] = useState(project.budgetRange[1].toString());
  const [category, setCategory] = useState<ProjectCategory>(project.category);

  const { mutateAsync: editProject, isPending } = useEditProject();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const min = Number.parseInt(budgetMin);
    const max = Number.parseInt(budgetMax);
    if (
      Number.isNaN(min) ||
      Number.isNaN(max) ||
      min <= 0 ||
      max <= 0 ||
      min > max
    ) {
      toast.error("Please enter a valid budget range");
      return;
    }

    try {
      await editProject({
        projectId: project.id,
        title,
        description,
        location,
        budgetRange: [BigInt(min), BigInt(max)],
        category,
      });
      toast.success("Project updated successfully!");
      onSuccess?.();
    } catch {
      toast.error("Failed to update project. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="edit-title">Project Title</Label>
        <Input
          id="edit-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="edit-description">Description</Label>
        <Textarea
          id="edit-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500 resize-none"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="edit-location">Location</Label>
        <Input
          id="edit-location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="edit-budgetMin">Min Budget (₹)</Label>
          <Input
            id="edit-budgetMin"
            type="number"
            value={budgetMin}
            onChange={(e) => setBudgetMin(e.target.value)}
            min="1"
            className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit-budgetMax">Max Budget (₹)</Label>
          <Input
            id="edit-budgetMax"
            type="number"
            value={budgetMax}
            onChange={(e) => setBudgetMax(e.target.value)}
            min="1"
            className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Category</Label>
        <Select
          value={category}
          onValueChange={(v) => setCategory(v as ProjectCategory)}
        >
          <SelectTrigger className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-[#0f0a1a] border-purple-700/30">
            <SelectItem value={ProjectCategory.renovation}>
              Renovation
            </SelectItem>
            <SelectItem value={ProjectCategory.newBuild}>New Build</SelectItem>
            <SelectItem value={ProjectCategory.interior}>Interior</SelectItem>
            <SelectItem value={ProjectCategory.exterior}>Exterior</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-3 pt-2">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="flex-1 border-purple-700/30 hover:bg-purple-700/10"
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          disabled={isPending}
          className="flex-1 bg-purple-700 hover:bg-purple-600 text-white font-semibold rounded-xl glow-purple-sm"
        >
          {isPending ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Saving...
            </span>
          ) : (
            "Save Changes"
          )}
        </Button>
      </div>
    </form>
  );
}
