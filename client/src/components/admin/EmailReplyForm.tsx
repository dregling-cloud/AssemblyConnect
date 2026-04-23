import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, AlertCircle } from "lucide-react";

interface EmailReplyFormProps {
  submissionId: number;
  submitterName: string;
  submitterEmail: string;
  originalSubject: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function EmailReplyForm({
  submissionId,
  submitterName,
  submitterEmail,
  originalSubject,
  onSuccess,
  onCancel,
}: EmailReplyFormProps) {
  const [replyMessage, setReplyMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendReplyMutation = trpc.contact.sendReply.useMutation();

  const handleSend = async () => {
    if (!replyMessage.trim()) {
      setError("Please enter a reply message");
      return;
    }

    setIsSending(true);
    setError(null);

    try {
      await sendReplyMutation.mutateAsync({
        id: submissionId,
        replyMessage: replyMessage.trim(),
      });

      setReplyMessage("");
      onSuccess();
    } catch (err: any) {
      setError(err.message || "Failed to send reply");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardHeader>
        <CardTitle className="text-lg">Send Reply</CardTitle>
        <CardDescription>
          Replying to {submitterName} ({submitterEmail})
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Preview */}
        <div className="bg-white p-3 rounded border text-sm">
          <div className="font-medium mb-1">To: {submitterEmail}</div>
          <div className="text-muted-foreground">Subject: Re: {originalSubject}</div>
        </div>

        {/* Error message */}
        {error && (
          <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
            <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Reply message textarea */}
        <div>
          <label className="text-sm font-medium mb-2 block">Reply Message</label>
          <Textarea
            placeholder="Type your reply here. Keep it professional and helpful."
            value={replyMessage}
            onChange={(e) => setReplyMessage(e.target.value)}
            rows={6}
            className="resize-none"
            disabled={isSending}
          />
          <p className="text-xs text-muted-foreground mt-1">
            {replyMessage.length}/5000 characters
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-2 justify-end">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isSending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSend}
            disabled={isSending || !replyMessage.trim()}
            className="gap-2"
          >
            <Send className="h-4 w-4" />
            {isSending ? "Sending..." : "Send Reply"}
          </Button>
        </div>

        {/* Help text */}
        <div className="bg-white p-3 rounded border text-xs text-muted-foreground">
          <p className="font-medium mb-1">Tips for effective replies:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Be professional and courteous</li>
            <li>Address the specific inquiry or concern</li>
            <li>Provide clear next steps if applicable</li>
            <li>Include relevant contact information</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
