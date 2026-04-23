import { useAuth } from "@/_core/hooks/useAuth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import {
  Users, FileText, DollarSign, BarChart3, CheckCircle2, XCircle,
  Clock, Loader2, ShieldAlert, Eye, TrendingUp, MessageSquare, Star, Trash2,
  Download, Mail, Shield, Search, UserCog
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import BlogPostList from "@/components/admin/BlogPostList";
import BlogPostForm from "@/components/admin/BlogPostForm";
import ContactSubmissionList from "@/components/admin/ContactSubmissionList";
import ContactSubmissionDetail from "@/components/admin/ContactSubmissionDetail";
import { AnalyticsDashboard } from "@/components/admin/AnalyticsDashboard";

export default function AdminDashboard() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Card className="max-w-md">
            <CardContent className="p-8 text-center">
              <ShieldAlert className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
              <p className="text-muted-foreground">You do not have admin permissions.</p>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="container py-8 flex-1">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">Admin Dashboard</h1>

        <Tabs defaultValue="analytics" className="space-y-6">
          <TabsList className="flex-wrap">
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="performers">Performers</TabsTrigger>
            <TabsTrigger value="leads">All Leads</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="emails">Email Lists</TabsTrigger>
            <TabsTrigger value="blog">Blog</TabsTrigger>
            <TabsTrigger value="contact">Contact</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
          </TabsList>

          <TabsContent value="analytics"><AnalyticsTab /></TabsContent>
          <TabsContent value="performers"><PerformersTab /></TabsContent>
          <TabsContent value="leads"><LeadsAdminTab /></TabsContent>
          <TabsContent value="reviews"><ReviewsAdminTab /></TabsContent>
          <TabsContent value="emails"><EmailListsTab /></TabsContent>
          <TabsContent value="blog"><BlogManagementTab /></TabsContent>
          <TabsContent value="contact"><ContactManagementTab /></TabsContent>
          <TabsContent value="users"><UsersManagementTab /></TabsContent>
        </Tabs>
      </div>
      <Footer />
    </div>
  );
}

// ─── Analytics Tab ─────────────────────────────────────────────────────────

function AnalyticsTab() {
  const { data, isLoading } = trpc.admin.analytics.useQuery();

  if (isLoading) return <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  const leadStats = data?.leadStats ?? { total: 0, exclusive: 0, open: 0, purchased: 0 };
  const revenueStats = data?.revenueStats ?? { totalRevenue: 0, totalPurchases: 0 };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Platform Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={<FileText className="h-5 w-5" />} label="Total Leads" value={leadStats.total} color="text-primary" />
          <StatCard icon={<Clock className="h-5 w-5" />} label="Exclusive" value={leadStats.exclusive} color="text-blue-600" />
          <StatCard icon={<Eye className="h-5 w-5" />} label="Open" value={leadStats.open} color="text-amber-600" />
          <StatCard icon={<CheckCircle2 className="h-5 w-5" />} label="Purchased" value={leadStats.purchased} color="text-green-600" />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" /> Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">${(revenueStats.totalRevenue / 100).toFixed(2)}</div>
            <p className="text-sm text-muted-foreground mt-1">{revenueStats.totalPurchases} total purchases</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" /> Avg Revenue per Lead
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              ${revenueStats.totalPurchases > 0 ? ((revenueStats.totalRevenue / revenueStats.totalPurchases) / 100).toFixed(2) : "0.00"}
            </div>
            <p className="text-sm text-muted-foreground mt-1">Per purchased lead</p>
          </CardContent>
        </Card>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Contact & Lead Analytics</h3>
        <AnalyticsDashboard />
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className={`${color} mb-2`}>{icon}</div>
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-sm text-muted-foreground">{label}</div>
      </CardContent>
    </Card>
  );
}

// ─── Performers Tab ────────────────────────────────────────────────────────

function PerformersTab() {
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const { data: performers, isLoading, refetch } = trpc.admin.performers.useQuery(
    statusFilter ? { status: statusFilter } : undefined
  );
  const [rejectDialog, setRejectDialog] = useState<{ id: number; name: string } | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const approveMutation = trpc.admin.approvePerformer.useMutation({
    onSuccess: () => { toast.success("Performer approved!"); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const rejectMutation = trpc.admin.rejectPerformer.useMutation({
    onSuccess: () => { toast.success("Performer rejected."); setRejectDialog(null); setRejectReason(""); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {["all", "pending", "approved", "rejected"].map(s => (
          <Button
            key={s}
            variant={(!statusFilter && s === "all") || statusFilter === s ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(s === "all" ? undefined : s)}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : performers && performers.length > 0 ? (
        <div className="grid gap-3">
          {performers.map((p: any) => (
            <Card key={p.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{p.businessName}</h3>
                    <Badge variant={p.status === "approved" ? "default" : p.status === "rejected" ? "destructive" : "secondary"}>
                      {p.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{p.contactName} &middot; {p.contactEmail}</p>
                </div>
                {p.status === "pending" && (
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => approveMutation.mutate({ id: p.id, origin: window.location.origin })} disabled={approveMutation.isPending}>
                      <CheckCircle2 className="h-4 w-4 mr-1" /> Approve
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => setRejectDialog({ id: p.id, name: p.businessName })}>
                      <XCircle className="h-4 w-4 mr-1" /> Reject
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card><CardContent className="p-8 text-center text-muted-foreground">No performers found.</CardContent></Card>
      )}

      <Dialog open={!!rejectDialog} onOpenChange={() => setRejectDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject {rejectDialog?.name}</DialogTitle>
            <DialogDescription>Optionally provide a reason for rejection.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label>Reason (optional)</Label>
            <Textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
            <Button variant="destructive" className="w-full" onClick={() => {
              if (rejectDialog) rejectMutation.mutate({ id: rejectDialog.id, reason: rejectReason || undefined });
            }} disabled={rejectMutation.isPending}>
              {rejectMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Confirm Rejection
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Reviews Admin Tab ─────────────────────────────────────────────────────────────────────

function ReviewsAdminTab() {
  const { data, isLoading, refetch } = trpc.admin.reviews.useQuery();

  const approveMutation = trpc.admin.approveReview.useMutation({
    onSuccess: () => { toast.success("Review approved!"); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const rejectMutation = trpc.admin.rejectReview.useMutation({
    onSuccess: () => { toast.success("Review rejected."); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = trpc.admin.deleteReview.useMutation({
    onSuccess: () => { toast.success("Review deleted."); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading) return <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  const allReviews = data?.reviews ?? [];

  return (
    <div>
      <p className="text-sm text-muted-foreground mb-4">{data?.total ?? 0} total reviews</p>
      {allReviews.length > 0 ? (
        <div className="grid gap-3">
          {allReviews.map((review: any) => (
            <Card key={review.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">{review.reviewerName}</span>
                      <span className="text-muted-foreground text-sm">at {review.schoolName}</span>
                      <Badge variant={
                        review.status === "approved" ? "default" :
                        review.status === "rejected" ? "destructive" : "secondary"
                      }>
                        {review.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 mb-1">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} className={`h-3.5 w-3.5 ${
                          i < review.rating ? "fill-amber-400 text-amber-400" : "fill-transparent text-muted-foreground/40"
                        }`} />
                      ))}
                    </div>
                    {review.title && <p className="font-medium text-sm">{review.title}</p>}
                    {review.body && <p className="text-sm text-muted-foreground mt-1">{review.body}</p>}
                    <p className="text-xs text-muted-foreground mt-2">
                      Show #{review.showId} &middot; {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-1 ml-4 shrink-0">
                    {review.status === "pending" && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => approveMutation.mutate({ id: review.id })} disabled={approveMutation.isPending}>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => rejectMutation.mutate({ id: review.id })} disabled={rejectMutation.isPending}>
                          <XCircle className="h-3.5 w-3.5" />
                        </Button>
                      </>
                    )}
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => {
                      if (confirm("Delete this review permanently?")) deleteMutation.mutate({ id: review.id });
                    }} disabled={deleteMutation.isPending}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card><CardContent className="p-8 text-center text-muted-foreground">No reviews yet.</CardContent></Card>
      )}
    </div>
  );
}

// ─── Leads Admin Tab ─────────────────────────────────────────────────────────────────────

function LeadsAdminTab() {
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [expandedLead, setExpandedLead] = useState<number | null>(null);
  const { data, isLoading } = trpc.admin.leads.useQuery(
    statusFilter ? { status: statusFilter } : undefined
  );

  if (isLoading) return <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  const allLeads = data?.leads ?? [];

  const statusColor = (status: string) => {
    switch (status) {
      case "exclusive": return "default";
      case "open": return "secondary";
      case "purchased": return "outline";
      default: return "destructive";
    }
  };

  return (
    <div>
      {/* Status filter buttons */}
      <div className="flex flex-wrap gap-2 mb-4">
        {["all", "exclusive", "open", "purchased", "expired"].map(s => (
          <Button
            key={s}
            variant={(!statusFilter && s === "all") || statusFilter === s ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(s === "all" ? undefined : s)}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </Button>
        ))}
      </div>

      <p className="text-sm text-muted-foreground mb-4">{data?.total ?? 0} leads{statusFilter ? ` (${statusFilter})` : ""}</p>

      {allLeads.length > 0 ? (
        <div className="grid gap-3">
          {allLeads.map((lead: any) => (
            <Card key={lead.id} className="cursor-pointer hover:border-primary/30 transition-colors" onClick={() => setExpandedLead(expandedLead === lead.id ? null : lead.id)}>
              <CardContent className="p-4">
                {/* Header row */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold">Lead #{lead.id}</span>
                      <Badge variant={statusColor(lead.status) as any}>{lead.status}</Badge>
                      {lead.notifiedPerformer && (
                        <Badge variant="outline" className="text-xs">Performer Notified</Badge>
                      )}
                      {lead.notifiedCategory && (
                        <Badge variant="outline" className="text-xs">Category Notified</Badge>
                      )}
                      {lead.purchaseCount > 0 && (
                        <Badge variant="outline" className="text-xs text-green-600 border-green-300">
                          {lead.purchaseCount} purchase{lead.purchaseCount !== 1 ? "s" : ""}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm font-medium mt-1">{lead.showTitle}</p>
                    <p className="text-sm text-muted-foreground">
                      {lead.performerName} &middot; {lead.city}, {lead.state}
                    </p>
                  </div>
                  <div className="text-right text-sm shrink-0 ml-4">
                    {lead.totalRevenue > 0 && (
                      <div className="font-semibold text-green-600">${(lead.totalRevenue / 100).toFixed(2)}</div>
                    )}
                    <div className="text-muted-foreground">{new Date(lead.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>

                {/* Expanded details */}
                {expandedLead === lead.id && (
                  <div className="mt-4 pt-4 border-t space-y-3">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                      <div>
                        <span className="text-muted-foreground">Teacher:</span>
                        <span className="ml-1 font-medium">{lead.teacherName}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">School:</span>
                        <span className="ml-1 font-medium">{lead.schoolName}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Email:</span>
                        <span className="ml-1 font-medium">{lead.email}</span>
                      </div>
                      {lead.phone && (
                        <div>
                          <span className="text-muted-foreground">Phone:</span>
                          <span className="ml-1 font-medium">{lead.phone}</span>
                        </div>
                      )}
                      <div>
                        <span className="text-muted-foreground">Exclusive Price:</span>
                        <span className="ml-1 font-medium">${(lead.exclusivePrice / 100).toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Open Price:</span>
                        <span className="ml-1 font-medium">${(lead.openPrice / 100).toFixed(2)}</span>
                      </div>
                    </div>

                    {lead.preferredDates && (
                      <div className="text-sm">
                        <span className="text-muted-foreground">Preferred Dates:</span>
                        <span className="ml-1">{lead.preferredDates}</span>
                      </div>
                    )}

                    {lead.message && (
                      <div className="text-sm">
                        <span className="text-muted-foreground">Message:</span>
                        <p className="mt-1 bg-muted/50 p-2 rounded text-sm">{lead.message}</p>
                      </div>
                    )}

                    {lead.status === "exclusive" && lead.exclusiveExpiresAt && (
                      <div className="text-sm">
                        <span className="text-muted-foreground">Exclusive Expires:</span>
                        <span className="ml-1">{new Date(lead.exclusiveExpiresAt).toLocaleString()}</span>
                      </div>
                    )}

                    <div className="text-sm">
                      <span className="text-muted-foreground">Performer:</span>
                      <span className="ml-1">{lead.performerName} ({lead.performerEmail})</span>
                    </div>

                    {/* Purchase history */}
                    {lead.purchases && lead.purchases.length > 0 && (
                      <div className="mt-2">
                        <h4 className="text-sm font-semibold mb-2 flex items-center gap-1">
                          <DollarSign className="h-3.5 w-3.5" /> Purchase History
                        </h4>
                        <div className="space-y-1">
                          {lead.purchases.map((p: any) => (
                            <div key={p.id} className="text-sm flex items-center justify-between bg-green-50 dark:bg-green-950/20 p-2 rounded">
                              <span>Performer #{p.performerId}</span>
                              <span className="font-medium text-green-600">${(p.amountCents / 100).toFixed(2)}</span>
                              <span className="text-muted-foreground">{new Date(p.purchasedAt).toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card><CardContent className="p-8 text-center text-muted-foreground">No leads found.</CardContent></Card>
      )}
    </div>
  );
}


// ─── Email Lists Tab ──────────────────────────────────────────────────────

function EmailListsTab() {
  const [activeList, setActiveList] = useState<"performers" | "schools">("performers");
  const { data: performerEmails, isLoading: loadingPerformers } = trpc.admin.performerEmails.useQuery();
  const { data: schoolEmails, isLoading: loadingSchools } = trpc.admin.schoolEmails.useQuery();

  const downloadCSV = (data: any[], filename: string, headers: string[]) => {
    if (!data || data.length === 0) {
      toast.error("No data to export");
      return;
    }
    const keys = Object.keys(data[0]);
    const csvRows = [
      headers.join(","),
      ...data.map(row => keys.map(k => {
        const val = (row as any)[k] ?? "";
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(","))
    ];
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${filename}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" /> Email Marketing Lists
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Export email lists for marketing campaigns. Lists are automatically compiled from performer profiles and school lead submissions.
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          variant={activeList === "performers" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveList("performers")}
        >
          Performer Emails
        </Button>
        <Button
          variant={activeList === "schools" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveList("schools")}
        >
          School Emails
        </Button>
      </div>

      {activeList === "performers" ? (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              {loadingPerformers ? "Loading..." : `${performerEmails?.length ?? 0} performer emails`}
            </p>
            <Button
              size="sm"
              variant="outline"
              disabled={loadingPerformers || !performerEmails?.length}
              onClick={() => downloadCSV(
                performerEmails ?? [],
                `performer-emails-${new Date().toISOString().split("T")[0]}.csv`,
                ["Business Name", "Contact Name", "Email"]
              )}
            >
              <Download className="h-4 w-4 mr-1" /> Export CSV
            </Button>
          </div>

          {loadingPerformers ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : performerEmails && performerEmails.length > 0 ? (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3 font-medium">Business Name</th>
                        <th className="text-left p-3 font-medium">Contact Name</th>
                        <th className="text-left p-3 font-medium">Email</th>
                      </tr>
                    </thead>
                    <tbody>
                      {performerEmails.map((p: any, i: number) => (
                        <tr key={i} className="border-b last:border-0 hover:bg-muted/30">
                          <td className="p-3">{p.businessName}</td>
                          <td className="p-3">{p.contactName}</td>
                          <td className="p-3 text-primary">{p.contactEmail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card><CardContent className="p-8 text-center text-muted-foreground">No performer emails yet.</CardContent></Card>
          )}
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              {loadingSchools ? "Loading..." : `${schoolEmails?.length ?? 0} school emails (deduplicated)`}
            </p>
            <Button
              size="sm"
              variant="outline"
              disabled={loadingSchools || !schoolEmails?.length}
              onClick={() => downloadCSV(
                schoolEmails ?? [],
                `school-emails-${new Date().toISOString().split("T")[0]}.csv`,
                ["Name", "Title", "School", "Email", "City", "State"]
              )}
            >
              <Download className="h-4 w-4 mr-1" /> Export CSV
            </Button>
          </div>

          {loadingSchools ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : schoolEmails && schoolEmails.length > 0 ? (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3 font-medium">Name</th>
                        <th className="text-left p-3 font-medium">Title</th>
                        <th className="text-left p-3 font-medium">School</th>
                        <th className="text-left p-3 font-medium">Email</th>
                        <th className="text-left p-3 font-medium">City, State</th>
                      </tr>
                    </thead>
                    <tbody>
                      {schoolEmails.map((s: any, i: number) => (
                        <tr key={i} className="border-b last:border-0 hover:bg-muted/30">
                          <td className="p-3">{s.contactName}</td>
                          <td className="p-3">{s.requesterTitle ?? "—"}</td>
                          <td className="p-3">{s.schoolName}</td>
                          <td className="p-3 text-primary">{s.email}</td>
                          <td className="p-3">{s.city}, {s.state}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card><CardContent className="p-8 text-center text-muted-foreground">No school emails yet.</CardContent></Card>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Users Management Tab ─────────────────────────────────────────────────

function UsersManagementTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const { data, isLoading, refetch } = trpc.admin.users.useQuery({ search: debouncedSearch || undefined });

  const promoteMutation = trpc.admin.promoteToAdmin.useMutation({
    onSuccess: () => { toast.success("User promoted to admin!"); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const demoteMutation = trpc.admin.demoteFromAdmin.useMutation({
    onSuccess: () => { toast.success("Admin role removed."); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const handleSearch = () => {
    setDebouncedSearch(searchQuery);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <UserCog className="h-5 w-5 text-primary" /> User Management
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Manage user roles. Promote users to admin to give them access to this dashboard, or demote admins back to regular users.
        </p>
      </div>

      {/* Search */}
      <div className="flex gap-2">
        <Input
          placeholder="Search by name or email..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") handleSearch(); }}
          className="max-w-sm"
        />
        <Button variant="outline" size="icon" onClick={handleSearch}>
          <Search className="h-4 w-4" />
        </Button>
      </div>

      <p className="text-sm text-muted-foreground">
        {isLoading ? "Loading..." : `${data?.total ?? 0} users${debouncedSearch ? ` matching "${debouncedSearch}"` : ""}`}
      </p>

      {isLoading ? (
        <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : data?.users && data.users.length > 0 ? (
        <div className="grid gap-3">
          {data.users.map((u: any) => (
            <Card key={u.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold">{u.name || "Unnamed User"}</span>
                    <Badge variant={u.role === "admin" ? "default" : "secondary"}>
                      {u.role === "admin" ? (
                        <><Shield className="h-3 w-3 mr-1" /> Admin</>
                      ) : "User"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {u.email || "No email"} &middot; Last active: {new Date(u.lastSignedIn).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0 ml-4">
                  {u.role === "user" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (confirm(`Promote ${u.name || u.email || "this user"} to admin?`)) {
                          promoteMutation.mutate({ userId: u.id });
                        }
                      }}
                      disabled={promoteMutation.isPending}
                    >
                      <Shield className="h-3.5 w-3.5 mr-1" /> Make Admin
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-destructive border-destructive/30 hover:bg-destructive/10"
                      onClick={() => {
                        if (confirm(`Remove admin role from ${u.name || u.email || "this user"}?`)) {
                          demoteMutation.mutate({ userId: u.id });
                        }
                      }}
                      disabled={demoteMutation.isPending}
                    >
                      <XCircle className="h-3.5 w-3.5 mr-1" /> Remove Admin
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card><CardContent className="p-8 text-center text-muted-foreground">No users found.</CardContent></Card>
      )}
    </div>
  );
}


// ─── Blog Management Tab ───────────────────────────────────────────────────

function BlogManagementTab() {
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const handleEditPost = (postId: number) => {
    setEditingPostId(postId);
  };

  const handleCreateNew = () => {
    setIsCreating(true);
    setEditingPostId(null);
  };

  const handleSave = () => {
    setEditingPostId(null);
    setIsCreating(false);
  };

  const handleCancel = () => {
    setEditingPostId(null);
    setIsCreating(false);
  };

  if (isCreating) {
    return <BlogPostForm onSave={handleSave} onCancel={handleCancel} />;
  }

  if (editingPostId) {
    return <BlogPostForm postId={editingPostId} onSave={handleSave} onCancel={handleCancel} />;
  }

  return (
    <BlogPostList onEditPost={handleEditPost} onCreateNew={handleCreateNew} />
  );
}


function ContactManagementTab() {
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<number | null>(null);

  return (
    <div className="space-y-6">
      {selectedSubmissionId ? (
        <ContactSubmissionDetail
          submissionId={selectedSubmissionId}
          onClose={() => setSelectedSubmissionId(null)}
          onUpdate={() => setSelectedSubmissionId(null)}
        />
      ) : (
        <ContactSubmissionList onSelectSubmission={setSelectedSubmissionId} />
      )}
    </div>
  );
}
