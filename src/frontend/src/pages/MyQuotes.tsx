import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import {
  AlertCircle,
  CheckCircle,
  Clock,
  FileText,
  XCircle,
} from "lucide-react";
import { QuoteStatus } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetMyQuotes } from "../hooks/useQueries";

const quoteStatusConfig = {
  [QuoteStatus.pending]: {
    label: "Pending",
    className: "bg-yellow-700/30 text-yellow-300 border-yellow-700/40",
    icon: Clock,
  },
  [QuoteStatus.accepted]: {
    label: "Accepted",
    className: "bg-green-700/30 text-green-300 border-green-700/40",
    icon: CheckCircle,
  },
  [QuoteStatus.rejected]: {
    label: "Rejected",
    className: "bg-red-700/30 text-red-300 border-red-700/40",
    icon: XCircle,
  },
  [QuoteStatus.expired]: {
    label: "Expired",
    className: "bg-gray-700/30 text-gray-400 border-gray-700/40",
    icon: AlertCircle,
  },
};

export default function MyQuotes() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const principalStr = identity?.getPrincipal().toString();
  const { data: quotes = [], isLoading } = useGetMyQuotes(principalStr);

  const pending = quotes.filter((q) => q.status === QuoteStatus.pending);
  const accepted = quotes.filter((q) => q.status === QuoteStatus.accepted);
  const rejected = quotes.filter((q) => q.status === QuoteStatus.rejected);
  const expired = quotes.filter((q) => q.status === QuoteStatus.expired);

  const grouped = [
    { label: "Pending", quotes: pending, status: QuoteStatus.pending },
    { label: "Accepted", quotes: accepted, status: QuoteStatus.accepted },
    { label: "Rejected", quotes: rejected, status: QuoteStatus.rejected },
    { label: "Expired", quotes: expired, status: QuoteStatus.expired },
  ].filter((g) => g.quotes.length > 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold">
          My <span className="gradient-text">Quotes</span>
        </h1>
        <p className="text-muted-foreground mt-1">
          Track all quotes you've submitted on projects.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total", value: quotes.length, color: "text-purple-400" },
          { label: "Pending", value: pending.length, color: "text-yellow-400" },
          {
            label: "Accepted",
            value: accepted.length,
            color: "text-green-400",
          },
          { label: "Rejected", value: rejected.length, color: "text-red-400" },
        ].map((s) => (
          <div key={s.label} className="glass-card rounded-xl p-4 text-center">
            <div className={`font-display text-2xl font-bold ${s.color}`}>
              {s.value}
            </div>
            <div className="text-muted-foreground text-xs mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-2xl bg-purple-700/10" />
          ))}
        </div>
      ) : quotes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-purple-700/20 flex items-center justify-center mb-4">
            <FileText className="w-8 h-8 text-purple-400" />
          </div>
          <h3 className="font-display font-semibold text-lg mb-2">
            No quotes yet
          </h3>
          <p className="text-muted-foreground text-sm max-w-xs mb-6">
            Browse open projects and submit quotes to start winning work.
          </p>
          <button
            type="button"
            onClick={() => navigate({ to: "/projects" })}
            className="text-purple-400 hover:text-purple-300 transition-colors text-sm font-medium"
          >
            Browse Projects →
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map(({ label, quotes: groupQuotes, status }) => {
            const config = quoteStatusConfig[status];
            const StatusIcon = config.icon;
            return (
              <div key={label}>
                <div className="flex items-center gap-2 mb-3">
                  <StatusIcon className="w-4 h-4 text-muted-foreground" />
                  <h2 className="font-display font-semibold text-lg">
                    {label}
                  </h2>
                  <span className="text-muted-foreground text-sm">
                    ({groupQuotes.length})
                  </span>
                </div>
                <div className="space-y-3">
                  {groupQuotes.map((quote) => (
                    <div
                      key={quote.id.toString()}
                      className="glass-card rounded-xl p-4 hover:border-purple-700/50 transition-all duration-200"
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex-1 min-w-0">
                          <button
                            type="button"
                            onClick={() =>
                              navigate({
                                to: "/projects/$projectId",
                                params: {
                                  projectId: quote.projectId.toString(),
                                },
                              })
                            }
                            className="text-sm font-medium text-purple-400 hover:text-purple-300 transition-colors"
                          >
                            View Project #{quote.projectId.toString()}
                          </button>
                          <p className="text-muted-foreground text-xs mt-0.5">
                            {formatDistanceToNow(
                              new Date(Number(quote.createdAt) / 1_000_000),
                              { addSuffix: true },
                            )}
                          </p>
                        </div>
                        <span
                          className={`text-xs px-2.5 py-1 rounded-full border font-medium ${config.className}`}
                        >
                          {config.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-foreground font-semibold">
                          ₹{Number(quote.price).toLocaleString()}
                        </span>
                        <span className="text-muted-foreground">
                          {Number(quote.estimatedDurationDays)} days
                        </span>
                      </div>
                      {quote.message && (
                        <p className="text-muted-foreground text-xs mt-2 line-clamp-2">
                          {quote.message}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
