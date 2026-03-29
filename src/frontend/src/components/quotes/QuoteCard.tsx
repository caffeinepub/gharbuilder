import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  User,
  XCircle,
} from "lucide-react";
import { QuoteStatus } from "../../backend";
import type { Quote } from "../../backend";
import { useGetUserProfile } from "../../hooks/useUserProfile";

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

interface QuoteCardProps {
  quote: Quote;
  isOwner: boolean;
  onRespond?: (quoteId: bigint, accept: boolean) => void;
  isResponding?: boolean;
}

export default function QuoteCard({
  quote,
  isOwner,
  onRespond,
  isResponding,
}: QuoteCardProps) {
  const { data: senderProfile } = useGetUserProfile(quote.sender.toString());
  const config =
    quoteStatusConfig[quote.status] || quoteStatusConfig[QuoteStatus.pending];
  const StatusIcon = config.icon;

  return (
    <div
      className={`glass-card rounded-xl p-5 transition-all duration-200 ${
        quote.status === QuoteStatus.accepted ? "border-green-700/30" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-purple-700/30 flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-purple-300" />
          </div>
          <div>
            <p className="font-medium text-sm">
              {senderProfile?.name || "Builder"}
            </p>
            <p className="text-xs text-muted-foreground capitalize">
              {senderProfile?.role || "user"}
            </p>
          </div>
        </div>
        <span
          className={`text-xs px-2.5 py-1 rounded-full border font-medium flex items-center gap-1.5 ${config.className}`}
        >
          <StatusIcon className="w-3 h-3" />
          {config.label}
        </span>
      </div>

      <div className="flex items-center gap-4 mb-3">
        <div className="flex items-center gap-1.5 text-sm">
          <DollarSign className="w-4 h-4 text-purple-400" />
          <span className="font-semibold text-foreground">
            ₹{Number(quote.price).toLocaleString()}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Calendar className="w-4 h-4 text-purple-400" />
          <span>{Number(quote.estimatedDurationDays)} days</span>
        </div>
      </div>

      <p className="text-muted-foreground text-sm leading-relaxed mb-3">
        {quote.message}
      </p>

      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(Number(quote.createdAt) / 1_000_000), {
            addSuffix: true,
          })}
        </span>

        {isOwner && quote.status === QuoteStatus.pending && onRespond && (
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => onRespond(quote.id, false)}
              disabled={isResponding}
              variant="ghost"
              className="text-red-400 hover:text-red-300 hover:bg-red-700/10 text-xs rounded-lg"
            >
              <XCircle className="w-3.5 h-3.5 mr-1" />
              Reject
            </Button>
            <Button
              size="sm"
              onClick={() => onRespond(quote.id, true)}
              disabled={isResponding}
              className="bg-green-700/30 hover:bg-green-700/50 text-green-300 border border-green-700/40 text-xs rounded-lg"
            >
              <CheckCircle className="w-3.5 h-3.5 mr-1" />
              Accept
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
