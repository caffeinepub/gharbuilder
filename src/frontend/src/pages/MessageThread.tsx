import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate, useParams } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { ArrowLeft, Send, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Message } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetMessageThread, useSendMessage } from "../hooks/useMessages";
import { useGetUserProfile } from "../hooks/useUserProfile";

function ParticipantName({ principal }: { principal: string }) {
  const { data: profile } = useGetUserProfile(principal);
  return <span>{profile?.name || `${principal.slice(0, 12)}...`}</span>;
}

function MessageBubble({
  message,
  isSent,
}: { message: Message; isSent: boolean }) {
  return (
    <div className={`flex ${isSent ? "justify-end" : "justify-start"} mb-3`}>
      {!isSent && (
        <div className="w-7 h-7 rounded-full bg-purple-700/30 flex items-center justify-center shrink-0 mr-2 mt-1">
          <User className="w-3.5 h-3.5 text-purple-300" />
        </div>
      )}
      <div
        className={`max-w-xs sm:max-w-sm lg:max-w-md ${isSent ? "items-end" : "items-start"} flex flex-col`}
      >
        <div
          className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
            isSent
              ? "bg-purple-700 text-white rounded-br-sm"
              : "bg-[#1a0f2e] text-foreground border border-purple-700/20 rounded-bl-sm"
          }`}
        >
          {message.text}
        </div>
        <span className="text-xs text-muted-foreground mt-1 px-1">
          {formatDistanceToNow(
            new Date(Number(message.timestamp) / 1_000_000),
            { addSuffix: true },
          )}
        </span>
      </div>
    </div>
  );
}

export default function MessageThread() {
  const { conversationId } = useParams({
    from: "/auth/messages/$conversationId",
  });
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const [text, setText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const convIdBigInt = BigInt(conversationId);
  const { data: thread, isLoading } = useGetMessageThread(convIdBigInt);
  const { mutateAsync: sendMessage, isPending: isSending } = useSendMessage();

  const myPrincipal = identity?.getPrincipal().toString();

  const otherParticipant = thread
    ? thread.participants[0].toString() === myPrincipal
      ? thread.participants[1].toString()
      : thread.participants[0].toString()
    : null;

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on message change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread?.messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !thread || !otherParticipant) return;
    try {
      const { Principal } = await import("@dfinity/principal");
      await sendMessage({
        receiver: Principal.fromText(otherParticipant),
        text: text.trim(),
        conversationId: convIdBigInt,
      });
      setText("");
    } catch {
      toast.error("Failed to send message");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(e as unknown as React.FormEvent);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-2xl">
        <Skeleton className="h-8 w-48 bg-purple-700/10" />
        <Skeleton className="h-96 rounded-2xl bg-purple-700/10" />
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-muted-foreground">Conversation not found.</p>
        <Button
          onClick={() => navigate({ to: "/messages" })}
          variant="ghost"
          className="mt-4 text-purple-400"
        >
          Back to Messages
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col max-w-2xl h-[calc(100vh-10rem)] animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4 pb-4 border-b border-purple-700/20">
        <button
          type="button"
          onClick={() => navigate({ to: "/messages" })}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="w-9 h-9 rounded-full bg-purple-700/30 flex items-center justify-center">
          <User className="w-4 h-4 text-purple-300" />
        </div>
        <div>
          <p className="font-medium text-sm">
            {otherParticipant ? (
              <ParticipantName principal={otherParticipant} />
            ) : (
              "Unknown"
            )}
          </p>
          <p className="text-xs text-muted-foreground">
            {thread.messages.length} message
            {thread.messages.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin py-2 space-y-1">
        {thread.messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground text-sm">
              No messages yet. Say hello!
            </p>
          </div>
        ) : (
          thread.messages.map((msg) => (
            <MessageBubble
              key={msg.id.toString()}
              message={msg}
              isSent={msg.sender.toString() === myPrincipal}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSend}
        className="mt-4 pt-4 border-t border-purple-700/20 flex gap-2 items-end"
      >
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message... (Enter to send)"
          rows={2}
          className="flex-1 bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500 resize-none text-sm"
        />
        <Button
          type="submit"
          disabled={isSending || !text.trim()}
          size="icon"
          className="bg-purple-700 hover:bg-purple-600 text-white rounded-xl h-10 w-10 shrink-0 glow-purple-sm"
        >
          {isSending ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </form>
    </div>
  );
}
