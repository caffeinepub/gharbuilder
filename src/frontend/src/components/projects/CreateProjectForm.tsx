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
import { useCreateProject } from "../../hooks/useQueries";

interface CreateProjectFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function CreateProjectForm({
  onSuccess,
  onCancel,
}: CreateProjectFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [category, setCategory] = useState<ProjectCategory | "">("");

  const { mutateAsync: createProject, isPending } = useCreateProject();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !title ||
      !description ||
      !location ||
      !budgetMin ||
      !budgetMax ||
      !category
    ) {
      toast.error("Please fill in all required fields");
      return;
    }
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
      await createProject({
        title,
        description,
        location,
        budgetRange: [BigInt(min), BigInt(max)],
        category: category as ProjectCategory,
      });
      toast.success("Project created successfully!");
      onSuccess?.();
    } catch (_err) {
      toast.error("Failed to create project. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="title">
          Project Title <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., 3BHK Apartment Renovation"
          className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">
          Description <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe your project requirements in detail..."
          rows={4}
          className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500 resize-none"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">
          Location <span className="text-destructive">*</span>
        </Label>
        <Input
          id="location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g., Bandra West, Mumbai"
          className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="budgetMin">
            Min Budget (₹) <span className="text-destructive">*</span>
          </Label>
          <Input
            id="budgetMin"
            type="number"
            value={budgetMin}
            onChange={(e) => setBudgetMin(e.target.value)}
            placeholder="50000"
            min="1"
            className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="budgetMax">
            Max Budget (₹) <span className="text-destructive">*</span>
          </Label>
          <Input
            id="budgetMax"
            type="number"
            value={budgetMax}
            onChange={(e) => setBudgetMax(e.target.value)}
            placeholder="200000"
            min="1"
            className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>
          Category <span className="text-destructive">*</span>
        </Label>
        <Select
          value={category}
          onValueChange={(v) => setCategory(v as ProjectCategory)}
        >
          <SelectTrigger className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500">
            <SelectValue placeholder="Select project category" />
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
              Creating...
            </span>
          ) : (
            "Create Project"
          )}
        </Button>
      </div>
    </form>
  );
}
