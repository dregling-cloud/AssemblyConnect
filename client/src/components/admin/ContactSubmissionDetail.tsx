import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mail, Phone, User, Calendar, MapPin, X, Reply } from "lucide-react";
import EmailReplyForm from "./EmailReplyForm";

interface ContactSubmissionDetailProps {
  submissionId: number;
  onClose: () => void;
  onUpdate: () => void;
}

export default function ContactSubmissionDetail({
  submissionId,
  onClose,
  onUpdate,
}: ContactSubmissionDetailProps) {
  const { data: submission, isLoading } = trpc.contact.getById.useQuery({
    id: submissionId,
  });

  const [status, setStatus] = useState<"new" | "read" | "responded" | "archived">(submission?.status || "new");
  const [adminNotes, setAdminNotes] = useState(submission?.adminNotes || "");
  const [isSaving, setIsSaving] = useState(false);
  const [showReplyForm, setShowReplyForm] = useState(false);

  const updateStatusMutation = trpc.contact.updateStatus.useMutation();

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateStatusMutation.mutateAsync({
        id: submissionId,
        status: status as any,
        adminNotes: adminNotes || undefined,
      });
      onUpdate();
    } catch (error) {
      alert("Failed to update submission");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-muted-foreground">Loading...</div>
        </CardContent>
      </Card>
    );
  }

  if (!submission) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-muted-foreground">Submission not found</div>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (s: string) => {
    switch (s) {
      case "new":
        return "bg-blue-100 text-blue-800";
      case "read":
        return "bg-gray-100 text-gray-800";
      case "responded":
        return "bg-green-100 text-green-800";
      case "archived":
        return "bg-gray-200 text-gray-700";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getUserTypeColor = (userType: string) => {
    switch (userType) {
      case "school":
        return "bg-purple-100 text-purple-800";
      case "performer":
        return "bg-orange-100 text-orange-800";
      case "other":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle>Submission Details</CardTitle>
          <CardDescription>View and manage this contact submission</CardDescription>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Submitter Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-2 flex items-center gap-2">
              <User className="h-4 w-4" />
              Name
            </label>
            <p className="text-sm text-muted-foreground">{submission.name}</p>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Email
            </label>
            <a
              href={`mailto:${submission.email}`}
              className="text-sm text-primary hover:underline"
            >
              {submission.email}
            </a>
          </div>

          {submission.phone && (
            <div>
              <label className="text-sm font-medium mb-2 flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Phone
              </label>
              <a
                href={`tel:${submission.phone}`}
                className="text-sm text-primary hover:underline"
              >
                {submission.phone}
              </a>
            </div>
          )}

          <div>
            <label className="text-sm font-medium mb-2">User Type</label>
            <Badge className={getUserTypeColor(submission.userType)}>
              {submission.userType}
            </Badge>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Submitted
            </label>
            <p className="text-sm text-muted-foreground">
              {new Date(submission.createdAt).toLocaleString()}
            </p>
          </div>

          {submission.ipAddress && (
            <div>
              <label className="text-sm font-medium mb-2 flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                IP Address
              </label>
              <p className="text-sm text-muted-foreground font-mono">{submission.ipAddress}</p>
            </div>
          )}
        </div>

        {/* Subject */}
        <div>
          <label className="text-sm font-medium mb-2 block">Subject</label>
          <p className="text-sm bg-muted p-3 rounded">{submission.subject}</p>
        </div>

        {/* Message */}
        <div>
          <label className="text-sm font-medium mb-2 block">Message</label>
          <div className="text-sm bg-muted p-4 rounded whitespace-pre-wrap max-h-64 overflow-y-auto">
            {submission.message}
          </div>
        </div>

        {/* Status Management */}
        <div className="border-t pt-6 space-y-4">
          <h3 className="font-semibold">Manage Submission</h3>

          <div>
            <label className="text-sm font-medium mb-2 block">Status</label>
            <Select value={status} onValueChange={(value) => setStatus(value as any)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="read">Read</SelectItem>
                <SelectItem value="responded">Responded</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Admin Notes</label>
            <Textarea
              placeholder="Add internal notes about this submission..."
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              rows={4}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground mt-1">
              These notes are only visible to admins
            </p>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowReplyForm(!showReplyForm)}
              className="gap-2"
            >
              <Reply className="h-4 w-4" />
              {showReplyForm ? "Hide Reply" : "Send Reply"}
            </Button>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>

        {/* Reply Form */}
        {showReplyForm && (
          <div className="border-t pt-6">
            <EmailReplyForm
              submissionId={submission.id}
              submitterName={submission.name}
              submitterEmail={submission.email}
              originalSubject={submission.subject}
              onSuccess={() => {
                setShowReplyForm(false);
                onUpdate();
              }}
              onCancel={() => setShowReplyForm(false)}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
