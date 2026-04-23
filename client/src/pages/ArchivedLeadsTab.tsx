import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Archive } from "lucide-react";
import { format } from "date-fns";

export function ArchivedLeadsTab() {
  const { data: archived, isLoading, error } = trpc.performer.archivedLeads.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-3">
              <div className="h-4 bg-muted rounded w-1/2"></div>
            </CardHeader>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            Error Loading Archived Leads
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{error.message}</p>
        </CardContent>
      </Card>
    );
  }

  if (!archived || archived.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Archive className="h-5 w-5" />
            No Archived Leads
          </CardTitle>
          <CardDescription>
            Expired and purchased leads will appear here for your records.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-sm text-muted-foreground">
        Showing {archived.length} archived lead{archived.length !== 1 ? 's' : ''}
      </div>

      {archived.map(lead => (
        <Card key={lead.id}>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <CardTitle className="text-lg">{lead.showTitle}</CardTitle>
                <CardDescription>
                  {lead.city}, {lead.state}
                </CardDescription>
              </div>
              <Badge variant={lead.status === "purchased" ? "default" : "secondary"}>
                {lead.status === "purchased" ? "Purchased" : "Expired"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {lead.schoolName && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">School</p>
                <p className="text-sm">{lead.schoolName}</p>
              </div>
            )}

            {lead.teacherName && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Contact</p>
                <p className="text-sm">{lead.teacherName}</p>
                {lead.requesterTitle && (
                  <p className="text-xs text-muted-foreground">{lead.requesterTitle}</p>
                )}
              </div>
            )}

            {lead.email && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Email</p>
                <p className="text-sm break-all">{lead.email}</p>
              </div>
            )}

            {lead.phone && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Phone</p>
                <p className="text-sm">{lead.phone}</p>
              </div>
            )}

            {lead.message && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                <p className="text-sm">{lead.message}</p>
              </div>
            )}

            <div className="pt-2 border-t">
              <p className="text-xs text-muted-foreground">
                {lead.status === "purchased" ? "Purchased" : "Expired"} on{" "}
                {format(new Date(lead.createdAt), "MMM d, yyyy 'at' h:mm a")}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
