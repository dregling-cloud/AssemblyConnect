import { useAuth } from "@/_core/hooks/useAuth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PhotoUploader from "@/components/PhotoUploader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { US_STATES, GRADE_LEVELS } from "@shared/types";
import {
  User, Plus, Eye, Lock, Unlock, DollarSign, Clock, MapPin,
  Loader2, CheckCircle2, AlertCircle, XCircle, Mail, Phone, Calendar, MessageSquare, ImagePlus,
  Circle, ArrowRight, Sparkles
} from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { ArchivedLeadsTab } from "./ArchivedLeadsTab";

export default function PerformerDashboard() {
  const { user, loading, isAuthenticated } = useAuth();
  const [location, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<string>("leads");
  
  // Get tab from query parameter
  useEffect(() => {
    const params = new URLSearchParams(location.split('?')[1]);
    const tab = params.get('tab');
    if (tab) setActiveTab(tab);
  }, [location]);
  
  const { data: onboarding, isLoading: onboardingLoading } = trpc.performer.onboardingStatus.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  if (loading || onboardingLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="max-w-2xl w-full">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Performer Dashboard</CardTitle>
              <CardDescription>Sign in to your account or create a new one</CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="border rounded-lg p-6 text-center">
                  <User className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Existing Performer</h3>
                  <p className="text-muted-foreground mb-6 text-sm">Already have an account? Sign in to access your dashboard and manage your shows.</p>
                  <Button onClick={() => { window.location.href = getLoginUrl(); }} className="w-full">
                    Sign In with Email
                  </Button>
                </div>
                <div className="border rounded-lg p-6 text-center">
                  <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">New Performer</h3>
                  <p className="text-muted-foreground mb-6 text-sm">Just getting started? Create a new account and start listing your shows to reach schools.</p>
                  <Button onClick={() => setLocation("/register")} variant="outline" className="w-full">
                    Create New Account
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  // If no profile yet, redirect to registration page
  if (onboarding && !onboarding.hasProfile) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Card className="max-w-md w-full">
            <CardContent className="p-8 text-center">
              <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Welcome to AssemblyConnect!</h2>
              <p className="text-muted-foreground mb-6">Create your performer profile to get started with leads and show listings.</p>
              <Button onClick={() => setLocation("/register")}>
                Create Your Profile <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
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
        <h1 className="text-2xl md:text-3xl font-bold mb-6">Performer Dashboard</h1>

        {/* Onboarding Checklist - show when not fully onboarded */}
        {onboarding && (!onboarding.isApproved || !onboarding.hasShows) && (
          <OnboardingChecklist onboarding={onboarding} />
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="leads">My Leads</TabsTrigger>
            <TabsTrigger value="shows">My Shows</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="purchased">Purchased Leads</TabsTrigger>
            <TabsTrigger value="archived">Archived</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
          </TabsList>

          <TabsContent value="leads"><LeadsTab /></TabsContent>
          <TabsContent value="shows"><ShowsTab /></TabsContent>
          <TabsContent value="profile"><ProfileTab /></TabsContent>
          <TabsContent value="purchased"><PurchasedTab /></TabsContent>
          <TabsContent value="archived"><ArchivedLeadsTab /></TabsContent>
          <TabsContent value="payments"><PaymentsTab /></TabsContent>
        </Tabs>
      </div>
      <Footer />
    </div>
  );
}

// ─── Onboarding Checklist ────────────────────────────────────────────────

function OnboardingChecklist({ onboarding }: { onboarding: any }) {
  const steps = [
    {
      label: "Create your profile",
      done: onboarding.hasProfile,
      hint: "Complete your business info and contact details",
    },
    {
      label: "Add a profile photo",
      done: onboarding.hasPhoto,
      hint: "Upload a professional photo to build trust with schools",
    },
    {
      label: "Write a detailed bio",
      done: onboarding.hasBio,
      hint: "Tell schools about your experience and what makes your shows special",
    },
    {
      label: "Get approved by admin",
      done: onboarding.isApproved,
      hint: onboarding.isPending
        ? "Your profile is being reviewed (typically 1-2 business days)"
        : onboarding.isRejected
          ? `Rejected: ${onboarding.rejectionReason || "Please update your profile and contact support"}`
          : "Complete the steps above to get reviewed",
    },
    {
      label: "List your first show",
      done: onboarding.hasShows,
      hint: "Add a show listing with description, category, and photos",
    },
  ];

  const completedCount = steps.filter(s => s.done).length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  return (
    <Card className="mb-6 border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Getting Started
          </CardTitle>
          <Badge variant="outline" className="text-primary border-primary/30">
            {completedCount}/{steps.length} complete
          </Badge>
        </div>
        <div className="w-full bg-muted rounded-full h-2 mt-2">
          <div
            className="bg-primary h-2 rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          {steps.map((step, i) => (
            <div key={i} className="flex items-start gap-3">
              {step.done ? (
                <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
              ) : (
                <Circle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
              )}
              <div>
                <span className={`text-sm font-medium ${step.done ? "text-green-700 line-through" : "text-foreground"}`}>
                  {step.label}
                </span>
                {!step.done && (
                  <p className="text-xs text-muted-foreground mt-0.5">{step.hint}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Leads Tab ─────────────────────────────────────────────────────────────

function LeadsTab() {
  const { data, isLoading } = trpc.performer.myLeads.useQuery();
  const [purchasingId, setPurchasingId] = useState<number | null>(null);
  const [purchasedLead, setPurchasedLead] = useState<any>(null);

  const purchaseMutation = trpc.performer.purchaseLead.useMutation({
    onSuccess: (result) => {
      if (result.checkoutUrl) {
        toast.info("Redirecting to checkout...");
        window.open(result.checkoutUrl, "_blank");
      }
      setPurchasingId(null);
    },
    onError: (err) => {
      toast.error(err.message);
      setPurchasingId(null);
    },
  });

  const handlePurchase = (leadId: number) => {
    setPurchasingId(leadId);
    purchaseMutation.mutate({ leadId, origin: window.location.origin });
  };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  const exclusive = data?.exclusive ?? [];
  const open = data?.open ?? [];

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Lock className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Exclusive Leads</h2>
          <Badge className="bg-primary/10 text-primary">${(10).toFixed(2)} each</Badge>
        </div>
        {exclusive.length === 0 ? (
          <Card><CardContent className="p-6 text-center text-muted-foreground">No exclusive leads at this time.</CardContent></Card>
        ) : (
          <div className="grid gap-4">
            {exclusive.map((lead: any) => (
              <LeadCard key={lead.id} lead={lead} type="exclusive" onPurchase={handlePurchase} isPurchasing={purchasingId === lead.id && purchaseMutation.isPending} />
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Unlock className="h-5 w-5 text-amber-600" />
          <h2 className="text-lg font-semibold">Open Leads</h2>
          <Badge className="bg-amber-100 text-amber-700">${(5).toFixed(2)} each</Badge>
        </div>
        {open.length === 0 ? (
          <Card><CardContent className="p-6 text-center text-muted-foreground">No open leads available in your categories.</CardContent></Card>
        ) : (
          <div className="grid gap-4">
            {open.map((lead: any) => (
              <LeadCard key={lead.id} lead={lead} type="open" onPurchase={handlePurchase} isPurchasing={purchasingId === lead.id && purchaseMutation.isPending} />
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!purchasedLead} onOpenChange={() => setPurchasedLead(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-green-500" /> Lead Purchased!</DialogTitle>
            <DialogDescription>Here is the full contact information for this lead.</DialogDescription>
          </DialogHeader>
          {purchasedLead && (
            <div className="space-y-3 mt-2">
              <InfoRow icon={<User className="h-4 w-4" />} label="Contact" value={purchasedLead.teacherName} />
               {purchasedLead.requesterTitle && <InfoRow icon={<User className="h-4 w-4" />} label="Title" value={purchasedLead.requesterTitle} />}
               <InfoRow icon={<MapPin className="h-4 w-4" />} label="School" value={purchasedLead.schoolName} />
              <InfoRow icon={<Mail className="h-4 w-4" />} label="Email" value={purchasedLead.email} />
              {purchasedLead.phone && <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone" value={purchasedLead.phone} />}
              <InfoRow icon={<MapPin className="h-4 w-4" />} label="Location" value={`${purchasedLead.city}, ${purchasedLead.state}`} />
              {purchasedLead.preferredDates && <InfoRow icon={<Calendar className="h-4 w-4" />} label="Preferred Dates" value={purchasedLead.preferredDates} />}
              {purchasedLead.message && <InfoRow icon={<MessageSquare className="h-4 w-4" />} label="Message" value={purchasedLead.message} />}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function LeadCard({ lead, type, onPurchase, isPurchasing }: {
  lead: any; type: "exclusive" | "open"; onPurchase: (id: number) => void; isPurchasing: boolean;
}) {
  const timeLeft = type === "exclusive" ? lead.expiresAt - Date.now() : 0;
  const hoursLeft = Math.max(0, Math.floor(timeLeft / (1000 * 60 * 60)));
  const minutesLeft = Math.max(0, Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60)));

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="font-semibold">{lead.showTitle}</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              <span>{lead.city}, {lead.state}</span>
            </div>
            {lead.message && (
              <p className="text-sm text-muted-foreground line-clamp-2 italic">"{lead.message}"</p>
            )}
            {type === "exclusive" && timeLeft > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-amber-600">
                <Clock className="h-3.5 w-3.5" />
                <span>Exclusive for {hoursLeft}h {minutesLeft}m</span>
              </div>
            )}
          </div>
          <Button
            onClick={() => onPurchase(lead.id)}
            disabled={isPurchasing}
            className={type === "exclusive" ? "" : "bg-amber-600 hover:bg-amber-700"}
          >
            {isPurchasing ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <DollarSign className="h-4 w-4 mr-1" />}
            Buy ${(lead.price / 100).toFixed(2)}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
      <div className="text-muted-foreground mt-0.5">{icon}</div>
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="font-medium">{value}</div>
      </div>
    </div>
  );
}

// ─── Shows Tab ─────────────────────────────────────────────────────────────

function ShowsTab() {
  const { data: profile } = trpc.performer.getMyProfile.useQuery();
  const { data: myShows, isLoading, refetch } = trpc.performer.myShows.useQuery();
  const { data: categories } = trpc.categories.list.useQuery();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingShow, setEditingShow] = useState<any>(null);

  const [form, setForm] = useState({
    title: "", description: "", categoryId: "", gradeLevel: "all",
    states: [] as string[], travelRadius: "", setupRequirements: "",
    duration: "", youtubeVideoUrl: "",
  });

  const createShow = trpc.performer.createShow.useMutation({
    onSuccess: () => {
      toast.success("Show created! You can now add photos.");
      setShowCreateDialog(false);
      setForm({ title: "", description: "", categoryId: "", gradeLevel: "all", states: [], travelRadius: "", setupRequirements: "", duration: "", youtubeVideoUrl: "" });
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingFeatured, setIsUploadingFeatured] = useState(false);
  const uploadPhoto = trpc.upload.showPhoto.useMutation();
  const deletePhoto = trpc.upload.uploadShowImage.useMutation();
  const uploadFeaturedImage = trpc.upload.uploadFeaturedImage.useMutation();
  const deleteFeaturedImage = trpc.upload.deleteFeaturedImage.useMutation();

  const handleUploadPhoto = async (showId: number, file: { fileName: string; fileData: string; contentType: string }) => {
    setIsUploading(true);
    try {
      await uploadPhoto.mutateAsync({ showId, ...file });
      toast.success("Photo uploaded!");
      refetch();
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeletePhoto = async (showId: number, photoUrl: string) => {
    try {
      await deletePhoto.mutateAsync({ showId, imageUrl: photoUrl });
      toast.success("Photo removed");
      refetch();
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  const handleUploadFeaturedImage = async (showId: number, file: { fileName: string; fileData: string; contentType: string }) => {
    setIsUploadingFeatured(true);
    try {
      await uploadFeaturedImage.mutateAsync({ showId, ...file });
      toast.success("Featured image uploaded!");
      refetch();
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setIsUploadingFeatured(false);
    }
  };

  const handleDeleteFeaturedImage = async (showId: number) => {
    try {
      await deleteFeaturedImage.mutateAsync({ showId });
      toast.success("Featured image removed");
      refetch();
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  if (!profile) {
    return (
      <Card><CardContent className="p-8 text-center">
        <AlertCircle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
        <h3 className="font-semibold text-lg mb-2">Profile Required</h3>
        <p className="text-muted-foreground">Create your performer profile first before listing shows.</p>
      </CardContent></Card>
    );
  }

  if (profile.status !== "approved") {
    return (
      <Card><CardContent className="p-8 text-center">
        <Clock className="h-12 w-12 text-amber-500 mx-auto mb-4" />
        <h3 className="font-semibold text-lg mb-2">Profile Pending Approval</h3>
        <p className="text-muted-foreground">Your profile is currently <Badge variant="outline">{profile.status}</Badge>. You can list shows once approved.</p>
      </CardContent></Card>
    );
  }

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createShow.mutate({
      title: form.title,
      description: form.description || undefined,
      categoryId: Number(form.categoryId),
      gradeLevel: form.gradeLevel as any,
      states: form.states.length > 0 ? form.states : undefined,
      travelRadius: form.travelRadius ? Number(form.travelRadius) : undefined,
      setupRequirements: form.setupRequirements || undefined,
      duration: form.duration || undefined,
      youtubeVideoUrl: form.youtubeVideoUrl || undefined,
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">My Shows ({myShows?.length ?? 0})</h2>
        <Button onClick={() => setShowCreateDialog(true)}><Plus className="h-4 w-4 mr-1" /> Add Show</Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : myShows && myShows.length > 0 ? (
        <div className="grid gap-6">
          {myShows.map((show: any) => (
            <Card key={show.id} className="overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg">{show.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-1">{show.description}</p>
                    <div className="flex gap-2 mt-2">
                      <Badge variant={show.isActive ? "default" : "secondary"}>{show.isActive ? "Active" : "Inactive"}</Badge>
                      <Badge variant="outline">{show.gradeLevel}</Badge>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => window.open(`/shows/${show.slug}`, "_blank")}>
                    <Eye className="h-4 w-4 mr-1" /> View
                  </Button>
                </div>

                {/* Featured image section */}
                <div className="border-t pt-4 mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <ImagePlus className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Featured Image</span>
                    <span className="text-xs text-muted-foreground text-amber-600">Displays in carousel</span>
                  </div>
                  {show.featuredImageUrl ? (
                    <div className="relative inline-block">
                      <img src={show.featuredImageUrl} alt="Featured" className="h-32 w-48 object-cover rounded-lg" />
                      <Button
                        size="sm"
                        variant="destructive"
                        className="absolute top-1 right-1"
                        onClick={() => handleDeleteFeaturedImage(show.id)}
                        disabled={isUploadingFeatured}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed rounded-lg p-6 text-center">
                      <p className="text-sm text-muted-foreground mb-3">No featured image yet</p>
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              if (file.size > 5 * 1024 * 1024) {
                                toast.error("Image must be less than 5MB");
                                return;
                              }
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                const fileData = event.target?.result as string;
                                handleUploadFeaturedImage(show.id, {
                                  fileName: file.name,
                                  fileData: fileData.split(',')[1],
                                  contentType: file.type,
                                });
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                        <Button type="button" variant="outline" size="sm" disabled={isUploadingFeatured}>
                          {isUploadingFeatured ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                          Upload Image
                        </Button>
                      </label>
                    </div>
                  )}
                </div>

                {/* Photo management section */}
                <div className="border-t pt-4">
                  <div className="flex items-center gap-2 mb-3">
                    <ImagePlus className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Show Photos</span>
                    <span className="text-xs text-muted-foreground">
                      ({((show.photoUrls as string[] | null) ?? []).length}/8)
                    </span>
                  </div>
                  <PhotoUploader
                    photos={((show.photoUrls as string[] | null) ?? [])}
                    onUpload={(file) => handleUploadPhoto(show.id, file)}
                    onDelete={(url) => handleDeletePhoto(show.id, url)}
                    maxPhotos={8}
                    isUploading={isUploading}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card><CardContent className="p-8 text-center text-muted-foreground">No shows yet. Click "Add Show" to create your first listing.</CardContent></Card>
      )}

      {/* Create Show Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Show</DialogTitle>
            <DialogDescription>Fill in the details for your assembly show listing. You can add photos after creating the show.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit} className="space-y-4 mt-2">
            <div>
              <Label>Show Title *</Label>
              <Input required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div>
              <Label>Category *</Label>
              <Select value={form.categoryId} onValueChange={v => setForm(f => ({ ...f, categoryId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {categories?.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Grade Level</Label>
              <Select value={form.gradeLevel} onValueChange={v => setForm(f => ({ ...f, gradeLevel: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {GRADE_LEVELS.map(g => <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea rows={4} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Duration</Label>
                <Input placeholder="e.g., 45 minutes" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} />
              </div>
              <div>
                <Label>Travel Radius (miles)</Label>
                <Input type="number" value={form.travelRadius} onChange={e => setForm(f => ({ ...f, travelRadius: e.target.value }))} />
              </div>
            </div>
            <div>
              <Label>YouTube Video URL</Label>
              <Input placeholder="https://youtube.com/watch?v=..." value={form.youtubeVideoUrl} onChange={e => setForm(f => ({ ...f, youtubeVideoUrl: e.target.value }))} />
            </div>
            <div>
              <Label>Setup Requirements</Label>
              <Textarea rows={2} value={form.setupRequirements} onChange={e => setForm(f => ({ ...f, setupRequirements: e.target.value }))} />
            </div>
            <Button type="submit" className="w-full" disabled={createShow.isPending}>
              {createShow.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Create Show
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Profile Tab ───────────────────────────────────────────────────────────

function ProfileTab() {
  const { data: profile, isLoading, refetch } = trpc.performer.getMyProfile.useQuery();
  const [form, setForm] = useState({
    businessName: "", contactName: "", contactEmail: "", contactPhone: "",
    bio: "", website: "",
  });
  const [initialized, setInitialized] = useState(false);
  const [isUploadingProfile, setIsUploadingProfile] = useState(false);

  const uploadProfilePhoto = trpc.upload.profilePhoto.useMutation();

  if (profile && !initialized) {
    setForm({
      businessName: profile.businessName ?? "",
      contactName: profile.contactName ?? "",
      contactEmail: profile.contactEmail ?? "",
      contactPhone: profile.contactPhone ?? "",
      bio: profile.bio ?? "",
      website: profile.website ?? "",
    });
    setInitialized(true);
  }

  const createProfile = trpc.performer.createProfile.useMutation({
    onSuccess: () => { toast.success("Profile created! Pending admin approval."); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const updateProfile = trpc.performer.updateProfile.useMutation({
    onSuccess: () => { toast.success("Profile updated!"); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      businessName: form.businessName,
      contactName: form.contactName,
      contactEmail: form.contactEmail,
      contactPhone: form.contactPhone || undefined,
      bio: form.bio || undefined,
      website: form.website || undefined,
    };
    if (profile) {
      updateProfile.mutate(data);
    } else {
      createProfile.mutate(data);
    }
  };

  const handleProfilePhotoUpload = async (file: { fileName: string; fileData: string; contentType: string }) => {
    setIsUploadingProfile(true);
    try {
      await uploadProfilePhoto.mutateAsync(file);
      toast.success("Profile photo updated!");
      refetch();
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setIsUploadingProfile(false);
    }
  };

  if (isLoading) return <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{profile ? "Edit Profile" : "Create Performer Profile"}</CardTitle>
        <CardDescription>
          {profile ? (
            <span className="flex items-center gap-2">
              Status: <Badge variant={profile.status === "approved" ? "default" : profile.status === "rejected" ? "destructive" : "secondary"}>
                {profile.status === "approved" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                {profile.status === "rejected" && <XCircle className="h-3 w-3 mr-1" />}
                {profile.status === "pending" && <Clock className="h-3 w-3 mr-1" />}
                {profile.status}
              </Badge>
              {profile.status === "rejected" && profile.rejectionReason && (
                <span className="text-destructive text-xs ml-2">Reason: {profile.rejectionReason}</span>
              )}
            </span>
          ) : "Fill in your details to register as a performer. Your profile will be reviewed by an admin."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Profile Photo */}
        {profile && (
          <div className="mb-6">
            <Label className="mb-2 block">Profile Photo</Label>
            <div className="flex items-start gap-4">
              {profile.photoUrl ? (
                <div className="h-24 w-24 rounded-full overflow-hidden border-2 border-muted flex-shrink-0">
                  <img src={profile.photoUrl} alt="Profile" className="h-full w-full object-cover" />
                </div>
              ) : (
                <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                  <User className="h-10 w-10 text-muted-foreground" />
                </div>
              )}
              <div className="flex-1">
                <PhotoUploader
                  photos={profile.photoUrl ? [profile.photoUrl] : []}
                  onUpload={handleProfilePhotoUpload}
                  maxPhotos={1}
                  isUploading={isUploadingProfile}
                />
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Business Name *</Label>
              <Input required value={form.businessName} onChange={e => setForm(f => ({ ...f, businessName: e.target.value }))} />
            </div>
            <div>
              <Label>Contact Name *</Label>
              <Input required value={form.contactName} onChange={e => setForm(f => ({ ...f, contactName: e.target.value }))} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Contact Email *</Label>
              <Input type="email" required value={form.contactEmail} onChange={e => setForm(f => ({ ...f, contactEmail: e.target.value }))} />
            </div>
            <div>
              <Label>Contact Phone</Label>
              <Input value={form.contactPhone} onChange={e => setForm(f => ({ ...f, contactPhone: e.target.value }))} />
            </div>
          </div>
          <div>
            <Label>Bio</Label>
            <Textarea rows={4} value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} />
          </div>
          <div>
            <Label>Website</Label>
            <Input placeholder="https://..." value={form.website} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} />
          </div>
          <Button type="submit" disabled={createProfile.isPending || updateProfile.isPending}>
            {(createProfile.isPending || updateProfile.isPending) ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
            {profile ? "Update Profile" : "Create Profile"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

// ─── Purchased Tab ─────────────────────────────────────────────────────────

function PurchasedTab() {
  const { data } = trpc.performer.myLeads.useQuery();
  const purchased = data?.purchased ?? [];

  if (purchased.length === 0) {
    return (
      <Card><CardContent className="p-8 text-center text-muted-foreground">
        No purchased leads yet. Purchase leads from the "My Leads" tab.
      </CardContent></Card>
    );
  }

  return (
    <div className="grid gap-4">
      {purchased.map((p: any) => (
        <Card key={p.id}>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">{p.showTitle}</h3>
              <Badge variant="outline">${(p.amountPaid / 100).toFixed(2)} paid</Badge>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <InfoRow icon={<User className="h-4 w-4" />} label="Contact" value={p.teacherName} />
               {p.requesterTitle && <InfoRow icon={<User className="h-4 w-4" />} label="Title" value={p.requesterTitle} />}
               <InfoRow icon={<MapPin className="h-4 w-4" />} label="School" value={p.schoolName} />
              <InfoRow icon={<Mail className="h-4 w-4" />} label="Email" value={p.email} />
              {p.phone && <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone" value={p.phone} />}
              <InfoRow icon={<MapPin className="h-4 w-4" />} label="Location" value={`${p.city}, ${p.state}`} />
              {p.preferredDates && <InfoRow icon={<Calendar className="h-4 w-4" />} label="Dates" value={p.preferredDates} />}
            </div>
            {p.message && (
              <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                <div className="text-xs text-muted-foreground mb-1">Message</div>
                <p className="text-sm">{p.message}</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}


// ─── Payments Tab ──────────────────────────────────────────────────────────

function PaymentsTab() {
  return (
    <div className="space-y-6">

      {/* Pricing Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Lead Pricing
          </CardTitle>
          <CardDescription>
            How much you pay to access school contact information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 border rounded-lg">
              <div className="text-sm text-muted-foreground mb-1">First 72 Hours (Exclusive)</div>
              <div className="text-3xl font-bold text-green-600">$10</div>
              <div className="text-xs text-muted-foreground mt-2">
                Only you can purchase this lead during the first 72 hours after the school submits it
              </div>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="text-sm text-muted-foreground mb-1">After 72 Hours (Open)</div>
              <div className="text-3xl font-bold text-blue-600">$5</div>
              <div className="text-xs text-muted-foreground mt-2">
                Other performers can also purchase this lead if the exclusive performer declines
              </div>
            </div>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg text-sm border border-blue-200">
            <div className="font-semibold mb-1 text-blue-900">How It Works</div>
            <div className="text-blue-800">
              When a school requests your show, you'll receive an email with the show details and a payment link. Pay to unlock the school's full contact information. You can also purchase leads from your "My Leads" tab.
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lead Purchase Flow */}
      <Card>
        <CardHeader>
          <CardTitle>Lead Purchase Flow</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">1</div>
            <div>
              <div className="font-semibold">School Submits Lead Request</div>
              <div className="text-sm text-muted-foreground">You receive an email with the show name, city/state, and any notes from the school</div>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">2</div>
            <div>
              <div className="font-semibold">Exclusive Window (72 Hours)</div>
              <div className="text-sm text-muted-foreground">Only you can purchase this lead for $10. Click the payment link in the email or use your "My Leads" tab</div>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">3</div>
            <div>
              <div className="font-semibold">After 72 Hours</div>
              <div className="text-sm text-muted-foreground">If you don't purchase, the lead becomes available to other performers for $5</div>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">4</div>
            <div>
              <div className="font-semibold">Receive School Contact Info</div>
              <div className="text-sm text-muted-foreground">After payment, you immediately receive the school's full contact information by email</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
