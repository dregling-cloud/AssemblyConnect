import { useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Lock, Shield } from "lucide-react";

export default function AdminSignIn() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect to admin dashboard if authenticated as admin
  useEffect(() => {
    if (isAuthenticated && user?.role === "admin") {
      setLocation("/admin");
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

  // If authenticated as non-admin, redirect to home
  if (isAuthenticated && user?.role !== "admin") {
    setLocation("/");
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <Navbar />
      <main className="flex-1 flex items-center justify-center container py-12">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Shield className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="text-2xl">Admin Access</CardTitle>
            <CardDescription>Sign in with your admin email to access the admin dashboard</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-muted p-4 rounded-lg border border-muted-foreground/20">
              <div className="flex items-start gap-3">
                <Lock className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-medium mb-1">Secure Access Only</p>
                  <p className="text-muted-foreground">Only authorized administrators can access this area. Sign in with your registered admin email.</p>
                </div>
              </div>
            </div>

            <Button
              size="lg"
              onClick={() => {
                window.location.href = getLoginUrl();
              }}
              className="w-full gap-2"
            >
              Sign In with Email
            </Button>

            <div className="text-center text-sm text-muted-foreground">
              <p>If you don't have admin access, please contact the system administrator.</p>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
