import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { US_STATES, GRADE_LEVELS } from "@shared/types";
import { MapPin, GraduationCap, Clock, Wrench, ArrowLeft, CheckCircle2, Loader2, Play } from "lucide-react";
import ReviewSection from "@/components/ReviewSection";
import StarRating from "@/components/StarRating";
import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { toast } from "sonner";
import { generateShowSchema } from "@/lib/jsonld";

export default function ShowDetail() {
  const [, params] = useRoute("/shows/:slug");
  const [, setLocation] = useLocation();
  const slug = params?.slug ?? "";

  const { data: show, isLoading } = trpc.shows.getBySlug.useQuery({ slug }, { enabled: !!slug });

  useEffect(() => {
    if (!show) return;
    const baseUrl = window.location.origin;
    const schema = generateShowSchema(baseUrl, {
      id: show.id.toString(),
      title: show.title,
      description: show.description || "",
      category: show.category?.name || "General",
      performerName: show.performer?.businessName || "Unknown",
    });
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.innerHTML = schema.__html;
    document.head.appendChild(script);
    return () => { document.head.removeChild(script); };
  }, [show]);

  const [showForm, setShowForm] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    teacherName: "", requesterTitle: "", schoolName: "", email: "", phone: "",
    preferredDates: "", message: "", city: "", state: "",
  });

  const submitLead = trpc.leads.submit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Your request has been submitted!");
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!show) return;
    submitLead.mutate({
      showId: show.id,
      teacherName: formData.teacherName,
      requesterTitle: formData.requesterTitle || undefined,
      schoolName: formData.schoolName,
      email: formData.email,
      phone: formData.phone || undefined,
      preferredDates: formData.preferredDates || undefined,
      message: formData.message || undefined,
      city: formData.city,
      state: formData.state,
    });
  };

  const gradeLabelMap: Record<string, string> = {};
  GRADE_LEVELS.forEach(g => { gradeLabelMap[g.value] = g.label; });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!show) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold mb-2">Show not found</h2>
            <Button variant="outline" onClick={() => setLocation("/search")}>Back to Search</Button>
          </div>
        </div>
      </div>
    );
  }

  const youtubeEmbedUrl = show.youtubeVideoUrl
    ? show.youtubeVideoUrl.replace("watch?v=", "embed/").replace("youtu.be/", "youtube.com/embed/")
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <div className="container py-8">
        <Button variant="ghost" size="sm" className="mb-4 gap-1" onClick={() => setLocation("/search")}>
          <ArrowLeft className="h-4 w-4" /> Back to Search
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Photo gallery */}
            {show.photoUrls && (show.photoUrls as string[]).length > 0 && (
              <div className="space-y-2">
                <div className="rounded-xl overflow-hidden cursor-pointer" onClick={() => setSelectedPhoto((show.photoUrls as string[])[0])}>
                  <img
                    src={(show.photoUrls as string[])[0]}
                    alt={show.title}
                    className="w-full h-64 md:h-96 object-cover hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
                {(show.photoUrls as string[]).length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {(show.photoUrls as string[]).map((url, i) => (
                      <img
                        key={i}
                        src={url}
                        alt={`${show.title} photo ${i + 1}`}
                        className={`w-20 h-20 object-cover rounded-lg cursor-pointer flex-shrink-0 border-2 transition-all hover:opacity-90 ${
                          selectedPhoto === url ? "border-primary" : "border-transparent"
                        }`}
                        onClick={() => setSelectedPhoto(url)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            <div>
              <div className="flex flex-wrap gap-2 mb-3">
                {show.category && <Badge>{show.category.name}</Badge>}
                {show.gradeLevel && <Badge variant="outline">{gradeLabelMap[show.gradeLevel] || show.gradeLevel}</Badge>}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">{show.title}</h1>
            </div>

            {/* Description */}
            <Card>
              <CardHeader><CardTitle>About This Show</CardTitle></CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {show.description || "No description provided."}
                </p>
              </CardContent>
            </Card>

            {/* Video */}
            {youtubeEmbedUrl && (
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Play className="h-5 w-5" /> Promo Video</CardTitle></CardHeader>
                <CardContent>
                  <div className="aspect-video rounded-lg overflow-hidden">
                    <iframe
                      src={youtubeEmbedUrl}
                      title="Show promo video"
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Setup requirements */}
            {show.setupRequirements && (
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Wrench className="h-5 w-5" /> Setup Requirements</CardTitle></CardHeader>
                <CardContent>
                  <p className="text-muted-foreground whitespace-pre-wrap">{show.setupRequirements}</p>
                </CardContent>
              </Card>
            )}

            {/* Reviews */}
            <ReviewSection showId={show.id} showTitle={show.title} />
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card className="sticky top-20">
              <CardContent className="p-6 space-y-4">
                <h3 className="font-semibold text-lg">Show Details</h3>
                <div className="space-y-3 text-sm">
                  {show.duration && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4 shrink-0" />
                      <span>Duration: {show.duration}</span>
                    </div>
                  )}
                  {show.travelRadius && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4 shrink-0" />
                      <span>Travel radius: {show.travelRadius} miles</span>
                    </div>
                  )}
                  {show.states && (show.states as string[]).length > 0 && (
                    <div className="flex items-start gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>Available in: {(show.states as string[]).join(", ")}</span>
                    </div>
                  )}

                </div>

                <div className="pt-2">
                  <Button className="w-full" size="lg" onClick={() => setShowForm(true)}>
                    Request Info - Free
                  </Button>
                  <p className="text-xs text-muted-foreground text-center mt-2">
                    No commitment. The performer will contact you directly.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Request Info Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          {submitted ? (
            <div className="text-center py-8">
              <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Request Submitted!</h3>
              <p className="text-muted-foreground mb-4">
                The performer will receive your inquiry and reach out to you soon.
              </p>
              <Button onClick={() => { setShowForm(false); setSubmitted(false); }}>Close</Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Request Info for "{show.title}"</DialogTitle>
                <DialogDescription>
                  Fill out the form below and the performer will contact you directly. This is free and no commitment.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="teacherName">Your Name *</Label>
                    <Input id="teacherName" required value={formData.teacherName} onChange={e => setFormData(d => ({ ...d, teacherName: e.target.value }))} />
                  </div>
                  <div>
                    <Label htmlFor="requesterTitle">Your Title *</Label>
                    <Select value={formData.requesterTitle} onValueChange={v => setFormData(d => ({ ...d, requesterTitle: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select your title" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Teacher">Teacher</SelectItem>
                        <SelectItem value="Principal">Principal</SelectItem>
                        <SelectItem value="Vice Principal">Vice Principal</SelectItem>
                        <SelectItem value="Counselor">Counselor</SelectItem>
                        <SelectItem value="PTA/PTO Chair">PTA/PTO Chair</SelectItem>
                        <SelectItem value="Activities Director">Activities Director</SelectItem>
                        <SelectItem value="Librarian">Librarian</SelectItem>
                        <SelectItem value="Administrator">Administrator</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="schoolName">School Name *</Label>
                  <Input id="schoolName" required value={formData.schoolName} onChange={e => setFormData(d => ({ ...d, schoolName: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" type="email" required value={formData.email} onChange={e => setFormData(d => ({ ...d, email: e.target.value }))} />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" value={formData.phone} onChange={e => setFormData(d => ({ ...d, phone: e.target.value }))} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="city">City *</Label>
                    <Input id="city" required value={formData.city} onChange={e => setFormData(d => ({ ...d, city: e.target.value }))} />
                  </div>
                  <div>
                    <Label htmlFor="state">State *</Label>
                    <Select value={formData.state} onValueChange={v => setFormData(d => ({ ...d, state: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select state" /></SelectTrigger>
                      <SelectContent>
                        {US_STATES.map(s => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="preferredDates">Preferred Dates</Label>
                  <Input id="preferredDates" placeholder="e.g., March 2026, flexible" value={formData.preferredDates} onChange={e => setFormData(d => ({ ...d, preferredDates: e.target.value }))} />
                </div>
                <div>
                  <Label htmlFor="message">Message</Label>
                  <Textarea id="message" rows={3} placeholder="Tell the performer about your event, audience size, etc." value={formData.message} onChange={e => setFormData(d => ({ ...d, message: e.target.value }))} />
                </div>
                <Button type="submit" className="w-full" size="lg" disabled={submitLead.isPending}>
                  {submitLead.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Submit Request
                </Button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Photo Lightbox */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setSelectedPhoto(null)}
        >
          <img
            src={selectedPhoto}
            alt="Full size"
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="absolute top-4 right-4 text-white/80 hover:text-white text-3xl font-light"
            onClick={() => setSelectedPhoto(null)}
          >
            &times;
          </button>
        </div>
      )}

      <Footer />
    </div>
  );
}
