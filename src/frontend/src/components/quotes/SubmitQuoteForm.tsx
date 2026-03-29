import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";
import { useSubmitQuote } from "../../hooks/useQueries";

interface SubmitQuoteFormProps {
  projectId: bigint;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function SubmitQuoteForm({
  projectId,
  onSuccess,
  onCancel,
}: SubmitQuoteFormProps) {
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [message, setMessage] = useState("");
  const { mutateAsync: submitQuote, isPending } = useSubmitQuote();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Number.parseInt(price);
    const durationNum = Number.parseInt(duration);
    if (Number.isNaN(priceNum) || priceNum <= 0) {
      toast.error("Please enter a valid price");
      return;
    }
    if (Number.isNaN(durationNum) || durationNum <= 0) {
      toast.error("Please enter a valid duration");
      return;
    }
    if (!message.trim()) {
      toast.error("Please enter a message");
      return;
    }

    try {
      await submitQuote({
        projectId,
        price: BigInt(priceNum),
        durationDays: BigInt(durationNum),
        message: message.trim(),
      });
      toast.success("Quote submitted successfully!");
      onSuccess?.();
    } catch (err) {
      const error = err as Error;
      if (error.message?.includes("not open")) {
        toast.error("This project is no longer accepting quotes.");
      } else if (error.message?.includes("own projects")) {
        toast.error("You cannot submit a quote on your own project.");
      } else {
        toast.error("Failed to submit quote. Please try again.");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="quote-price">
            Your Price (₹) <span className="text-destructive">*</span>
          </Label>
          <Input
            id="quote-price"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="150000"
            min="1"
            className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="quote-duration">
            Duration (days) <span className="text-destructive">*</span>
          </Label>
          <Input
            id="quote-duration"
            type="number"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="30"
            min="1"
            className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="quote-message">
          Message <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="quote-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe your approach, experience, and why you're the best fit for this project..."
          rows={4}
          className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500 resize-none"
          required
        />
      </div>

      <div className="flex gap-3 pt-1">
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
              Submitting...
            </span>
          ) : (
            "Submit Quote"
          )}
        </Button>
      </div>
    </form>
  );
}
