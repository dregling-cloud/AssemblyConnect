import { useState } from "react";
import { useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { Loader2, CheckCircle2, Mail, ArrowRight, Lock, Shield } from "lucide-react";
import { toast } from "sonner";

type RecoveryStep = "email" | "verify" | "success";

export default function AccountRecovery() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<RecoveryStep>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  // Resend cooldown timer
  useState(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  });

  const requestRecovery = trpc.auth.requestRecovery.useMutation({
    onSuccess: () => {
      toast.success("Recovery code sent to your email!");
      setResendCooldown(60);
      setStep("verify");
    },
    onError: (err) => toast.error(err.message),
  });

  const verifyRecovery = trpc.auth.verifyRecovery.useMutation({
    onSuccess: () => {
      toast.success("Account recovery verified! Redirecting to sign in...");
      setStep("success");
      setTimeout(() => {
        window.location.href = getLoginUrl();
      }, 2000);
    },
    onError: (err) => toast.error(err.message),
  });

  const handleRequestRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }
    requestRecovery.mutate({ email });
  };

  const handleVerifyRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || code.length !== 6) {
      toast.error("Please enter a 6-digit code");
      return;
    }
    verifyRecovery.mutate({ email, code });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <div className="container py-8 flex-1 flex items-center justify-center">
        <div className="max-w-2xl w-full">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="h-16 w-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
              <Lock className="h-8 w-8" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Recover Your Account</h1>
            <p className="text-muted-foreground">
              Verify your email to regain access to your AssemblyConnect account
            </p>
          </div>

          {/* Progress indicator */}
          <div className="flex items-center gap-3 mb-8">
            <div className={`flex items-center gap-2`}>
              <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold ${
                step === "email" ? "bg-primary text-primary-foreground" : 
                step === "verify" || step === "success" ? "bg-green-500 text-white" : 
                "bg-muted text-muted-foreground"
              }`}>
                {step === "verify" || step === "success" ? <CheckCircle2 className="h-4 w-4" /> : "1"}
              </div>
              <span className={`text-sm font-medium ${step === "email" ? "" : "text-green-600"}`}>Enter Email</span>
            </div>
            <div className="flex-1 h-px bg-border" />
            <div className={`flex items-center gap-2`}>
              <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold ${
                step === "verify" ? "bg-primary text-primary-foreground" : 
                step === "success" ? "bg-green-500 text-white" : 
                "bg-muted text-muted-foreground"
              }`}>
                {step === "success" ? <CheckCircle2 className="h-4 w-4" /> : "2"}
              </div>
              <span className={`text-sm font-medium ${step === "verify" || step === "success" ? "" : "text-muted-foreground"}`}>Verify Code</span>
            </div>
            <div className="flex-1 h-px bg-border" />
            <div className={`flex items-center gap-2`}>
              <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold ${
                step === "success" ? "bg-green-500 text-white" : "bg-muted text-muted-foreground"
              }`}>
                {step === "success" ? <CheckCircle2 className="h-4 w-4" /> : "3"}
              </div>
              <span className={`text-sm font-medium ${step === "success" ? "" : "text-muted-foreground"}`}>Sign In</span>
            </div>
          </div>

          {/* Step 1: Email */}
          {step === "email" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-primary" />
                  Enter Your Email
                </CardTitle>
                <CardDescription>
                  We'll send you a recovery code to verify your account.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleRequestRecovery} className="space-y-5">
                  <div>
                    <Label className="mb-1.5 block">Email Address</Label>
                    <Input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      autoFocus
                    />
                    <p className="text-xs text-muted-foreground mt-1.5">
                      Enter the email address associated with your AssemblyConnect performer account.
                    </p>
                  </div>

                  <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground">
                    <p className="font-medium text-foreground mb-1">Security</p>
                    <ul className="space-y-1 list-disc list-inside">
                      <li>Recovery codes expire in 15 minutes</li>
                      <li>You can only make 5 attempts per code</li>
                      <li>After verification, you'll sign in with OAuth</li>
                    </ul>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={requestRecovery.isPending || !email}
                  >
                    {requestRecovery.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Mail className="h-4 w-4 mr-2" />
                    )}
                    Send Recovery Code
                  </Button>

                  <div className="text-center text-sm">
                    <p className="text-muted-foreground">
                      Remember your password?{" "}
                      <a href={getLoginUrl()} className="text-primary underline hover:no-underline">
                        Sign in instead
                      </a>
                    </p>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Verify Code */}
          {step === "verify" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  Verify Recovery Code
                </CardTitle>
                <CardDescription>
                  Enter the 6-digit code we sent to {email}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleVerifyRecovery} className="space-y-5">
                  <div>
                    <Label className="mb-1.5 block">Recovery Code</Label>
                    <Input
                      placeholder="000000"
                      value={code}
                      onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      maxLength={6}
                      className="text-center text-2xl tracking-widest font-mono"
                      autoFocus
                    />
                    <p className="text-xs text-muted-foreground mt-1.5">
                      Check your email for the 6-digit code. It will expire in 15 minutes.
                    </p>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={verifyRecovery.isPending || code.length !== 6}
                  >
                    {verifyRecovery.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                    )}
                    Verify Code
                  </Button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={handleRequestRecovery}
                      disabled={resendCooldown > 0 || requestRecovery.isPending}
                      className="text-sm text-primary hover:underline disabled:text-muted-foreground"
                    >
                      {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
                    </button>
                  </div>

                  <div className="text-center text-sm">
                    <button
                      type="button"
                      onClick={() => {
                        setStep("email");
                        setCode("");
                      }}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      Use a different email
                    </button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Success */}
          {step === "success" && (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2">Account Recovery Verified!</h2>
                <p className="text-muted-foreground mb-6">
                  Your email has been verified. You can now sign in to your account using your email and Manus OAuth.
                </p>
                <p className="text-sm text-muted-foreground mb-6">
                  Redirecting to sign in page...
                </p>
                <Button onClick={() => window.location.href = getLoginUrl()} size="lg" className="w-full">
                  Go to Sign In <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Help section */}
          <div className="mt-8 bg-secondary/40 rounded-lg p-6 text-center text-sm text-muted-foreground">
            <p className="font-medium text-foreground mb-2">Still having trouble?</p>
            <p>
              If you don't receive a recovery code or have other issues, please contact our support team at{" "}
              <a href="mailto:support@assemblyconnect.com" className="text-primary underline hover:no-underline">
                support@assemblyconnect.com
              </a>
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
