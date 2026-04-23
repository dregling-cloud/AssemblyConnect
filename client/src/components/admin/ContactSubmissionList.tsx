import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Mail, Phone, Clock, Trash2, Archive, Eye } from "lucide-react";

interface ContactSubmissionListProps {
  onSelectSubmission: (id: number) => void;
}

export default function ContactSubmissionList({ onSelectSubmission }: ContactSubmissionListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [userTypeFilter, setUserTypeFilter] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [limit] = useState(50);
  const [offset, setOffset] = useState(0);

  const { data: submissions = [], isLoading, refetch } = trpc.contact.list.useQuery({
    limit,
    offset,
  });

  const updateStatusMutation = trpc.contact.updateStatus.useMutation();
  const deleteMutation = trpc.contact.delete.useMutation();

  // Filter submissions based on search and filters
  const filteredSubmissions = useMemo(() => {
    return submissions.filter((sub) => {
      const matchesSearch =
        searchTerm === "" ||
        sub.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.subject.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === "all" || sub.status === statusFilter;
      const matchesUserType = userTypeFilter === "all" || sub.userType === userTypeFilter;

      return matchesSearch && matchesStatus && matchesUserType;
    });
  }, [submissions, searchTerm, statusFilter, userTypeFilter]);

  const getStatusColor = (status: string) => {
    switch (status) {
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

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filteredSubmissions.map((s) => s.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectSubmission = (id: number, checked: boolean) => {
    const newSelected = new Set(selectedIds);
    if (checked) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    setSelectedIds(newSelected);
  };

  const handleBulkStatusUpdate = async (newStatus: string) => {
    Array.from(selectedIds).forEach(async (id) => {
      await updateStatusMutation.mutateAsync({
        id,
        status: newStatus as any,
      });
    });
    setSelectedIds(new Set());
    refetch();
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selectedIds.size} submission(s)?`)) return;
    Array.from(selectedIds).forEach(async (id) => {
      await deleteMutation.mutateAsync({ id });
    });
    setSelectedIds(new Set());
    refetch();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this submission?")) return;
    await deleteMutation.mutateAsync({ id });
    refetch();
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter & Search</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Search</label>
              <Input
                placeholder="Name, email, or subject..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="read">Read</SelectItem>
                  <SelectItem value="responded">Responded</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">User Type</label>
              <Select value={userTypeFilter} onValueChange={setUserTypeFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="school">School</SelectItem>
                  <SelectItem value="performer">Performer</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                  setUserTypeFilter("all");
                }}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedIds.size > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                {selectedIds.size} submission(s) selected
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkStatusUpdate("read")}
                >
                  Mark as Read
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkStatusUpdate("responded")}
                >
                  Mark as Responded
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkStatusUpdate("archived")}
                >
                  Archive
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={handleBulkDelete}
                >
                  Delete
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Submissions List */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Submissions</CardTitle>
          <CardDescription>
            {filteredSubmissions.length} submission(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No submissions found
            </div>
          ) : (
            <div className="space-y-3">
              {/* Header */}
              <div className="grid grid-cols-12 gap-3 pb-3 border-b font-medium text-sm">
                <div className="col-span-1">
                  <Checkbox
                    checked={selectedIds.size === filteredSubmissions.length && filteredSubmissions.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </div>
                <div className="col-span-2">Name</div>
                <div className="col-span-2">Email</div>
                <div className="col-span-2">Subject</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-1">Actions</div>
              </div>

              {/* Rows */}
              {filteredSubmissions.map((submission) => (
                <div
                  key={submission.id}
                  className="grid grid-cols-12 gap-3 p-3 rounded border hover:bg-gray-50 items-center"
                >
                  <div className="col-span-1">
                    <Checkbox
                      checked={selectedIds.has(submission.id)}
                      onCheckedChange={(checked) =>
                        handleSelectSubmission(submission.id, checked as boolean)
                      }
                    />
                  </div>
                  <div className="col-span-2">
                    <div className="font-medium text-sm">{submission.name}</div>
                    <Badge variant="outline" className={getUserTypeColor(submission.userType)}>
                      {submission.userType}
                    </Badge>
                  </div>
                  <div className="col-span-2 text-sm text-muted-foreground">
                    {submission.email}
                  </div>
                  <div className="col-span-2 text-sm truncate">{submission.subject}</div>
                  <div className="col-span-2">
                    <Badge className={getStatusColor(submission.status)}>
                      {submission.status}
                    </Badge>
                  </div>
                  <div className="col-span-1 flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onSelectSubmission(submission.id)}
                      title="View details"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(submission.id)}
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex justify-between items-center">
        <Button
          variant="outline"
          onClick={() => setOffset(Math.max(0, offset - limit))}
          disabled={offset === 0}
        >
          Previous
        </Button>
        <span className="text-sm text-muted-foreground">
          Showing {offset + 1} to {offset + filteredSubmissions.length}
        </span>
        <Button
          variant="outline"
          onClick={() => setOffset(offset + limit)}
          disabled={filteredSubmissions.length < limit}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
