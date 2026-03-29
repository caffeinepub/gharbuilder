import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Principal } from "@dfinity/principal";
import { useNavigate } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { MessageSquare, Plus, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { ConversationSummary } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetConversations, useSendMessage } from "../hooks/useMessages";
import { useGetUserProfile } from "../hooks/useUserProfile";

function ConversationItem({ conv }: { conv: ConversationSummary }) {
  const navigate = useNavigate();
  const { data: participantProfile } = useGetUserProfile(
    conv.participant.toString(),
  );

  return (
    <button
      type="button"
      onClick={() =>
        navigate({
          to: "/messages/$conversationId",
          params: { conversationId: conv.conversationId.toString() },
        })
      }
      className="w-full glass-card rounded-xl p-4 text-left hover:border-purple-700/50 transition-all duration-200 flex items-center gap-3"
    >
      <div className="w-10 h-10 rounded-full bg-purple-700/30 flex items-center justify-center shrink-0">
        <User className="w-5 h-5 text-purple-300" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <span className="font-medium text-sm truncate">
            {participantProfile?.name ||
              `${conv.participant.toString().slice(0, 12)}...`}
          </span>
          <span className="text-xs text-muted-foreground shrink-0">
            {formatDistanceToNow(
              new Date(Number(conv.lastMessageTime) / 1_000_000),
              { addSuffix: true },
            )}
          </span>
        </div>
        <p className="text-muted-foreground text-xs truncate">
          {conv.lastMessage}
        </p>
      </div>
      {Number(conv.unreadMessages) > 0 && (
        <div className="w-5 h-5 rounded-full bg-purple-600 text-white text-xs flex items-center justify-center font-bold shrink-0">
          {Number(conv.unreadMessages)}
        </div>
      )}
    </button>
  );
}

function NewConversationModal({ onClose }: { onClose: () => void }) {
  const [principalInput, setPrincipalInput] = useState("");
  const [message, setMessage] = useState("");
  const { mutateAsync: sendMessage, isPending } = useSendMessage();
  const navigate = useNavigate();

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!principalInput.trim() || !message.trim()) return;
    try {
      const receiver = Principal.fromText(principalInput.trim());
      const newConvId = await sendMessage({
        receiver,
        text: message.trim(),
        conversationId: null,
      });
      toast.success("Conversation started!");
      onClose();
      navigate({
        to: "/messages/$conversationId",
        params: { conversationId: newConvId.toString() },
      });
    } catch {
      toast.error("Failed to start conversation. Check the principal ID.");
    }
  };

  return (
    <form onSubmit={handleSend} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="principal">Recipient Principal ID</Label>
        <Input
          id="principal"
          value={principalInput}
          onChange={(e) => setPrincipalInput(e.target.value)}
          placeholder="e.g., aaaaa-aa"
          className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500 font-mono text-sm"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="first-message">Message</Label>
        <Input
          id="first-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your first message..."
          className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500"
          required
        />
      </div>
      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="flex-1 border-purple-700/30"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isPending}
          className="flex-1 bg-purple-700 hover:bg-purple-600 text-white rounded-xl"
        >
          {isPending ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Sending...
            </span>
          ) : (
            "Send Message"
          )}
        </Button>
      </div>
    </form>
  );
}

export default function Conversations() {
  const [showNew, setShowNew] = useState(false);
  const { data: conversations = [], isLoading } = useGetConversations();

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">
            <span className="gradient-text">Messages</span>
          </h1>
          <p className="text-muted-foreground mt-1">
            Your conversations with clients and builders.
          </p>
        </div>
        <Button
          onClick={() => setShowNew(true)}
          className="bg-purple-700 hover:bg-purple-600 text-white rounded-xl glow-purple-sm flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 rounded-xl bg-purple-700/10" />
          ))}
        </div>
      ) : conversations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-purple-700/20 flex items-center justify-center mb-4">
            <MessageSquare className="w-8 h-8 text-purple-400" />
          </div>
          <h3 className="font-display font-semibold text-lg mb-2">
            No conversations yet
          </h3>
          <p className="text-muted-foreground text-sm max-w-xs mb-6">
            Start a conversation with a builder or client to discuss projects.
          </p>
          <Button
            onClick={() => setShowNew(true)}
            className="bg-purple-700 hover:bg-purple-600 text-white rounded-xl glow-purple-sm"
          >
            Start a Conversation
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {conversations.map((conv) => (
            <ConversationItem
              key={conv.conversationId.toString()}
              conv={conv}
            />
          ))}
        </div>
      )}

      <Dialog open={showNew} onOpenChange={setShowNew}>
        <DialogContent className="bg-[#0f0a1a] border-purple-700/30 text-foreground max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display gradient-text">
              New Conversation
            </DialogTitle>
          </DialogHeader>
          <NewConversationModal onClose={() => setShowNew(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
