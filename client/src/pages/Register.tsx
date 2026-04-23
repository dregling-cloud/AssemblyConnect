import { useAuth } from "@/_core/hooks/useAuth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import {
  User, Loader2, CheckCircle2, ArrowRight, Sparkles,
  Building2, Mail, Phone, FileText, Globe, UserCircle
} from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Register() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { data: existingProfile, isLoading: profileLoading } = trpc.performer.getMyProfile.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const [form, setForm] = useState({
    businessName: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    bio: "",
    website: "",
  });

  // Pre-fill email from auth user
  useEffect(() => {
    if (user?.email && !form.contactEmail) {
      setForm(f => ({ ...f, contactEmail: user.email || "" }));
    }
    if (user?.name && !form.contactName) {
      setForm(f => ({ ...f, contactName: user.name || "" }));
    }
  }, [user]);

  const createProfile = trpc.performer.createProfile.useMutation({
    onSuccess: () => {
      toast.success("Welcome to AssemblyConnect! Your profile is pending approval.");
      setLocation("/dashboard");
    },
    onError: (err) => toast.error(err.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createProfile.mutate({
      businessName: form.businessName,
      contactName: form.contactName,
      contactEmail: form.contactEmail,
      contactPhone: form.contactPhone || undefined,
      bio: form.bio || undefined,
      website: form.website || undefined,
      origin: window.location.origin,
    });
  };

  if (loading || profileLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  // If already has a profile, redirect to dashboard
  if (isAuthenticated && existingProfile) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Card className="max-w-md w-full">
            <CardContent className="p-8 text-center">
              <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">You Already Have a Profile</h2>
              <p className="text-muted-foreground mb-4">
                Your performer profile for "{existingProfile.businessName}" is{" "}
                <Badge variant={existingProfile.status === "approved" ? "default" : "secondary"}>
                  {existingProfile.status}
                </Badge>
              </p>
              <Button onClick={() => setLocation("/dashboard")}>
                Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  // Not authenticated - show sign-in prompt
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />

        {/* Hero section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/20">
          <div className="container py-16 md:py-24 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <Sparkles className="h-4 w-4" />
                Join our performer community
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground leading-tight mb-6">
                Grow Your Assembly Business with AssemblyConnect
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
                List your shows, receive leads from schools across the country, and connect with educators looking for your talent.
              </p>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-72 h-72 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/30 rounded-full translate-y-1/2 -translate-x-1/3 blur-3xl" />
        </section>

        {/* Benefits */}
        <section className="container py-12">
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto mb-12">
            {[
              {
                title: "Get Found by Schools",
                desc: "Your shows appear in search results when schools look for assembly performers in your area and category.",
                icon: <Building2 className="h-6 w-6" />,
              },
              {
                title: "Receive Quality Leads",
                desc: "Get exclusive 72-hour access to new leads at $10, or browse open leads in your category for just $5.",
                icon: <Mail className="h-6 w-6" />,
              },
              {
                title: "Grow Your Business",
                desc: "Build your reputation with reviews, showcase your shows with photos and videos, and expand your reach.",
                icon: <Sparkles className="h-6 w-6" />,
              },
            ].map(item => (
              <div key={item.title} className="text-center">
                <div className="h-14 w-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                  {item.icon}
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Button
              size="lg"
              className="px-8"
              onClick={() => { window.location.href = getLoginUrl(); }}
            >
              Sign In to Get Started <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <p className="text-sm text-muted-foreground mt-3">
              Already have an account? <a href={getLoginUrl()} className="text-primary underline">Sign in</a> to access your dashboard.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section className="bg-secondary/40 py-12">
          <div className="container">
            <h2 className="text-2xl font-bold text-center mb-8">How It Works for Performers</h2>
            <div className="grid md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              {[
                { step: "1", title: "Create Your Profile", desc: "Sign up and tell us about your business" },
                { step: "2", title: "Get Approved", desc: "Our team reviews your profile within 1-2 days" },
                { step: "3", title: "List Your Shows", desc: "Add shows with descriptions, photos, and videos" },
                { step: "4", title: "Receive Leads", desc: "Schools find you and submit inquiries" },
              ].map(item => (
                <div key={item.step} className="text-center">
                  <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-3 text-lg font-bold">
                    {item.step}
                  </div>
                  <h3 className="font-semibold mb-1">{item.title}</h3>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Footer />
      </div>
    );
  }

  // Authenticated but no profile - show registration form
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="container py-8 flex-1">
        <div className="max-w-2xl mx-auto">
          {/* Progress indicator */}
          <div className="flex items-center gap-3 mb-8">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">1</div>
              <span className="text-sm font-medium">Create Profile</span>
            </div>
            <div className="flex-1 h-px bg-border" />
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-sm font-bold">2</div>
              <span className="text-sm text-muted-foreground">Get Approved</span>
            </div>
            <div className="flex-1 h-px bg-border" />
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-sm font-bold">3</div>
              <span className="text-sm text-muted-foreground">List Shows</span>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCircle className="h-5 w-5 text-primary" />
                Create Your Performer Profile
              </CardTitle>
              <CardDescription>
                Tell us about your assembly show business. Your profile will be reviewed by our team within 1-2 business days.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="flex items-center gap-1.5 mb-1.5">
                      <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                      Business Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      required
                      placeholder="e.g., Amazing Assembly Shows"
                      value={form.businessName}
                      onChange={e => setForm(f => ({ ...f, businessName: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label className="flex items-center gap-1.5 mb-1.5">
                      <User className="h-3.5 w-3.5 text-muted-foreground" />
                      Contact Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      required
                      placeholder="Your full name"
                      value={form.contactName}
                      onChange={e => setForm(f => ({ ...f, contactName: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="flex items-center gap-1.5 mb-1.5">
                      <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                      Contact Email <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={form.contactEmail}
                      onChange={e => setForm(f => ({ ...f, contactEmail: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label className="flex items-center gap-1.5 mb-1.5">
                      <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                      Contact Phone
                    </Label>
                    <Input
                      placeholder="(555) 123-4567"
                      value={form.contactPhone}
                      onChange={e => setForm(f => ({ ...f, contactPhone: e.target.value }))}
                    />
                  </div>
                </div>

                <div>
                  <Label className="flex items-center gap-1.5 mb-1.5">
                    <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                    About Your Business
                  </Label>
                  <Textarea
                    rows={4}
                    placeholder="Tell schools about your assembly shows, your experience, and what makes your performances special..."
                    value={form.bio}
                    onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    A detailed bio helps schools understand your offerings and increases your chances of approval.
                  </p>
                </div>

                <div>
                  <Label className="flex items-center gap-1.5 mb-1.5">
                    <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                    Website
                  </Label>
                  <Input
                    placeholder="https://www.yourwebsite.com"
                    value={form.website}
                    onChange={e => setForm(f => ({ ...f, website: e.target.value }))}
                  />
                </div>

                <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground">
                  <p className="font-medium text-foreground mb-1">What happens next?</p>
                  <ul className="space-y-1 list-disc list-inside">
                    <li>Our team will review your profile within 1-2 business days</li>
                    <li>You'll receive an email when your profile is approved</li>
                    <li>Once approved, you can start listing your shows and receiving leads</li>
                  </ul>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={createProfile.isPending}
                >
                  {createProfile.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                  )}
                  Create Profile & Get Started
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
}
