import { useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LogIn, Users, TrendingUp, Music } from "lucide-react";

export default function PerformerSignIn() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect to actual dashboard if authenticated as performer
  useEffect(() => {
    if (isAuthenticated && user?.role !== "admin") {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, user, setLocation]);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">Loading...</div>
        </div>
        <Footer />
      </div>
    );
  }

  // If authenticated as admin, redirect to admin dashboard
  if (isAuthenticated && user?.role === "admin") {
    setLocation("/admin");
    return null;
  }

  // Sign-in page for performers
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 container py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Performer Dashboard</h1>
            <p className="text-lg text-muted-foreground">
              Sign in to manage your shows, view leads, and grow your business
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Music className="h-5 w-5" />
                  Manage Your Shows
                </CardTitle>
                <CardDescription>Create and edit your show listings</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Upload photos, videos, and descriptions to showcase your performances to schools nationwide.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Track Your Leads
                </CardTitle>
                <CardDescription>Monitor lead requests and purchases</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  View pending leads, purchase exclusive contact information, and track your sales performance.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Connect with Schools
                </CardTitle>
                <CardDescription>Build relationships with educators</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Receive lead requests from schools looking for your type of performance and expand your network.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LogIn className="h-5 w-5" />
                  Easy Access
                </CardTitle>
                <CardDescription>Sign in with your account</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Use your existing account to access all your performer tools and manage your business.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg border border-primary/20 p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Ready to Get Started?</h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Sign in to your performer account to access your dashboard, manage shows, and view leads from schools across the country.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => {
                  window.location.href = getLoginUrl();
                }}
                className="gap-2"
              >
                <LogIn className="h-5 w-5" />
                Sign In to Dashboard
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => {
                  setLocation("/register");
                }}
              >
                Create New Account
              </Button>
            </div>
          </div>

          <div className="mt-12 text-center text-sm text-muted-foreground">
            <p>
              Don't have an account yet?{" "}
              <button
                onClick={() => setLocation("/register")}
                className="text-primary hover:underline font-semibold"
              >
                Become a performer
              </button>
              {" "}and start listing your shows today.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
