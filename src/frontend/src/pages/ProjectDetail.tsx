import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate, useParams } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  MapPin,
  Tag,
  User,
} from "lucide-react";
import { useState } from "react";
import { ProjectCategory, ProjectStatus } from "../backend";
import StatusBadge from "../components/projects/StatusBadge";
import QuoteList from "../components/quotes/QuoteList";
import SubmitQuoteForm from "../components/quotes/SubmitQuoteForm";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetProject, useRespondToQuote } from "../hooks/useQueries";
import { useGetCallerUserProfile } from "../hooks/useUserProfile";
import { useGetUserProfile } from "../hooks/useUserProfile";

const categoryLabels: Record<string, string> = {
  [ProjectCategory.renovation]: "Renovation",
  [ProjectCategory.newBuild]: "New Build",
  [ProjectCategory.interior]: "Interior",
  [ProjectCategory.exterior]: "Exterior",
};

function ClientName({ principal }: { principal: string }) {
  const { data: profile } = useGetUserProfile(principal);
  return <span>{profile?.name || `${principal.slice(0, 8)}...`}</span>;
}

export default function ProjectDetail() {
  const { projectId } = useParams({ from: "/auth/projects/$projectId" });
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const [showQuoteForm, setShowQuoteForm] = useState(false);

  const projectIdBigInt = BigInt(projectId);
  const { data, isLoading, error } = useGetProject(projectIdBigInt);
  const { mutateAsync: respondToQuote, isPending: isResponding } =
    useRespondToQuote();

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Skeleton className="h-8 w-48 bg-purple-700/10" />
        <Skeleton className="h-64 rounded-2xl bg-purple-700/10" />
        <Skeleton className="h-48 rounded-2xl bg-purple-700/10" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-muted-foreground">
          Project not found or failed to load.
        </p>
        <Button
          onClick={() => navigate({ to: "/projects" })}
          variant="ghost"
          className="mt-4 text-purple-400"
        >
          Back to Projects
        </Button>
      </div>
    );
  }

  const [project, quotes] = data;
  const isOwner =
    identity?.getPrincipal().toString() === project.client.toString();
  const canSubmitQuote =
    !isOwner && project.status === ProjectStatus.open && userProfile !== null;

  const handleRespond = async (quoteId: bigint, accept: boolean) => {
    try {
      await respondToQuote({ projectId: project.id, quoteId, accept });
    } catch {
      // error handled in component
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Back button */}
      <button
        type="button"
        onClick={() => navigate({ to: "/projects" })}
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Projects
      </button>

      {/* Project Header */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <h1 className="font-display text-2xl font-bold mb-2">
              {project.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-purple-400" />
                {project.location}
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-purple-400" />
                {formatDistanceToNow(
                  new Date(Number(project.createdAt) / 1_000_000),
                  { addSuffix: true },
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <User className="w-4 h-4 text-purple-400" />
                <ClientName principal={project.client.toString()} />
              </div>
            </div>
          </div>
          <StatusBadge status={project.status} />
        </div>

        <p className="text-muted-foreground leading-relaxed mb-5">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="w-4 h-4 text-purple-400" />
            <span className="text-foreground font-medium">
              ₹{Number(project.budgetRange[0]).toLocaleString()} – ₹
              {Number(project.budgetRange[1]).toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Tag className="w-4 h-4 text-purple-400" />
            <span className="text-purple-300 bg-purple-700/20 px-2.5 py-1 rounded-full text-xs font-medium">
              {categoryLabels[project.category] || project.category}
            </span>
          </div>
        </div>

        {canSubmitQuote && (
          <div className="mt-5 pt-5 border-t border-purple-700/20">
            <Button
              onClick={() => setShowQuoteForm(true)}
              className="bg-purple-700 hover:bg-purple-600 text-white rounded-xl glow-purple-sm"
            >
              Submit a Quote
            </Button>
          </div>
        )}
      </div>

      {/* Quotes Section */}
      <div>
        <h2 className="font-display text-xl font-semibold mb-4">
          Quotes{" "}
          <span className="text-muted-foreground text-base font-normal">
            ({quotes.length})
          </span>
        </h2>
        <QuoteList
          quotes={quotes}
          isOwner={isOwner}
          onRespond={handleRespond}
          isResponding={isResponding}
        />
      </div>

      {/* Submit Quote Dialog */}
      <Dialog open={showQuoteForm} onOpenChange={setShowQuoteForm}>
        <DialogContent className="bg-[#0f0a1a] border-purple-700/30 text-foreground max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display gradient-text">
              Submit a Quote
            </DialogTitle>
          </DialogHeader>
          <SubmitQuoteForm
            projectId={project.id}
            onSuccess={() => setShowQuoteForm(false)}
            onCancel={() => setShowQuoteForm(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
