"use client";

import { useState } from "react";
import { trpc } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";
import { useAuth } from "@clerk/nextjs";
import { ReplyIcon, ThumbsUpIcon } from "lucide-react";
import { SignInButton } from "@clerk/nextjs";

interface CommentSectionProps {
  matchId: string;
}

export const CommentSection = ({ matchId }: CommentSectionProps) => {
  const { userId, isSignedIn } = useAuth();
  const [commentContent, setCommentContent] = useState("");
  const [replyContent, setReplyContent] = useState<Record<string, string>>({});
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  const { data: comments, refetch: refetchComments } =
    trpc.comments.getMatchComments.useQuery({ matchId });

  const addComment = trpc.comments.addComment.useMutation({
    onSuccess: () => {
      setCommentContent("");
      refetchComments();
    },
  });

  const addReply = trpc.comments.addComment.useMutation({
    onSuccess: () => {
      setReplyingTo(null);
      setReplyContent({});
      refetchComments();
    },
  });

  const handleSubmitComment = () => {
    if (!commentContent.trim()) return;

    addComment.mutate({
      matchId,
      content: commentContent,
    });
  };

  const handleSubmitReply = (parentId: string) => {
    if (!replyContent[parentId]?.trim()) return;

    addReply.mutate({
      matchId,
      content: replyContent[parentId],
      parentId,
    });
  };

  const toggleReply = (commentId: string) => {
    setReplyingTo(replyingTo === commentId ? null : commentId);
  };

  // Group comments by parent/child relationship
  const topLevelComments = comments?.filter((comment) => !comment.parentId);
  const commentReplies = comments?.reduce((acc, comment) => {
    if (comment.parentId) {
      if (!acc[comment.parentId]) {
        acc[comment.parentId] = [];
      }
      acc[comment.parentId].push(comment);
    }
    return acc;
  }, {} as Record<string, typeof comments>);

  const renderComment = (comment: (typeof comments)[0], isReply = false) => (
    <div
      key={comment.id}
      className={`${isReply ? "ml-12 mt-2" : "mt-4"} border-l-2 pl-4 ${
        isReply ? "border-gray-200" : "border-gray-300"
      }`}
    >
      <div className="flex items-start gap-3">
        <Avatar className="h-8 w-8">
          <AvatarImage src={comment.user.imageUrl} alt={comment.user.name} />
          <AvatarFallback>
            {comment.user.name.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold">{comment.user.name}</span>
            <span className="text-xs text-muted-foreground">
              {format(new Date(comment.createdAt), "MMM d, yyyy • h:mm a")}
            </span>
          </div>
          <p className="mt-1 text-sm">{comment.content}</p>

          {isSignedIn && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-1 h-6 gap-1 text-xs"
              onClick={() => toggleReply(comment.id)}
            >
              <ReplyIcon className="h-3 w-3" />
              {replyingTo === comment.id ? "Cancel" : "Reply"}
            </Button>
          )}

          {replyingTo === comment.id && (
            <div className="mt-2">
              <Textarea
                placeholder="Write a reply..."
                className="min-h-24 text-sm"
                value={replyContent[comment.id] || ""}
                onChange={(e) =>
                  setReplyContent({
                    ...replyContent,
                    [comment.id]: e.target.value,
                  })
                }
              />
              <Button
                size="sm"
                className="mt-2"
                onClick={() => handleSubmitReply(comment.id)}
                disabled={addReply.isLoading}
              >
                {addReply.isLoading ? "Posting..." : "Post Reply"}
              </Button>
            </div>
          )}
        </div>
      </div>

      {commentReplies &&
        commentReplies[comment.id]?.map((reply) => renderComment(reply, true))}
    </div>
  );

  return (
    <div className="mt-8 rounded-lg border bg-card p-6 shadow">
      <h2 className="text-xl font-bold">Comments</h2>

      {isSignedIn ? (
        <div className="mt-4">
          <Textarea
            placeholder="Share your thoughts about this match..."
            className="min-h-32"
            value={commentContent}
            onChange={(e) => setCommentContent(e.target.value)}
          />
          <Button
            className="mt-2"
            onClick={handleSubmitComment}
            disabled={addComment.isLoading || !commentContent.trim()}
          >
            {addComment.isLoading ? "Posting..." : "Post Comment"}
          </Button>
        </div>
      ) : (
        <div className="mt-4 rounded-md bg-muted p-4 text-center">
          <p className="mb-2">Sign in to join the conversation</p>
          <SignInButton>
            <Button>Sign In</Button>
          </SignInButton>
        </div>
      )}

      <div className="mt-6">
        {topLevelComments?.length === 0 ? (
          <p className="text-center text-muted-foreground">
            Be the first to comment on this match!
          </p>
        ) : (
          topLevelComments?.map((comment) => renderComment(comment))
        )}
      </div>
    </div>
  );
};
