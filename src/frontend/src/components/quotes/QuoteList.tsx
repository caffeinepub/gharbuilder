import { FileText } from "lucide-react";
import { QuoteStatus } from "../../backend";
import type { Quote } from "../../backend";
import QuoteCard from "./QuoteCard";

interface QuoteListProps {
  quotes: Quote[];
  isOwner: boolean;
  onRespond?: (quoteId: bigint, accept: boolean) => void;
  isResponding?: boolean;
}

export default function QuoteList({
  quotes,
  isOwner,
  onRespond,
  isResponding,
}: QuoteListProps) {
  if (quotes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center glass-card rounded-2xl">
        <div className="w-12 h-12 rounded-xl bg-purple-700/20 flex items-center justify-center mb-3">
          <FileText className="w-6 h-6 text-purple-400" />
        </div>
        <p className="font-medium text-sm mb-1">No quotes yet</p>
        <p className="text-muted-foreground text-xs max-w-xs">
          {isOwner
            ? "Builders and contractors will submit quotes here once they find your project."
            : "Be the first to submit a quote on this project!"}
        </p>
      </div>
    );
  }

  // Sort: pending first, then accepted, then rejected/expired
  const sorted = [...quotes].sort((a, b) => {
    const order = {
      [QuoteStatus.pending]: 0,
      [QuoteStatus.accepted]: 1,
      [QuoteStatus.rejected]: 2,
      [QuoteStatus.expired]: 3,
    };
    return (order[a.status] ?? 4) - (order[b.status] ?? 4);
  });

  return (
    <div className="space-y-3">
      {sorted.map((quote) => (
        <QuoteCard
          key={quote.id.toString()}
          quote={quote}
          isOwner={isOwner}
          onRespond={onRespond}
          isResponding={isResponding}
        />
      ))}
    </div>
  );
}
