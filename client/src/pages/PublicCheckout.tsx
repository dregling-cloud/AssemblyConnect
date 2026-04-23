import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, Loader2, CheckCircle2 } from "lucide-react";

export function PublicCheckout() {
  const [location] = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);

  // Extract query parameters
  const searchParams = new URLSearchParams(location.split("?")[1]);
  const leadId = searchParams.get("leadId");
  const performerId = searchParams.get("performerId");
  const token = searchParams.get("token");

  useEffect(() => {
    async function initializeCheckout() {
      try {
        if (!leadId || !performerId || !token) {
          setError("Invalid checkout link. Missing required parameters.");
          setLoading(false);
          return;
        }

        // Call the public checkout endpoint
        const response = await fetch("/api/stripe/public-checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            leadId: parseInt(leadId),
            performerId: parseInt(performerId),
            token,
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          setError(data.error || "Failed to initialize checkout");
          setLoading(false);
          return;
        }

        const data = await response.json();
        setCheckoutUrl(data.checkoutUrl);
        setLoading(false);

        // Redirect to Stripe checkout
        if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
        }
      } catch (err) {
        console.error("Checkout error:", err);
        setError("An error occurred while initializing checkout");
        setLoading(false);
      }
    }

    initializeCheckout();
  }, [leadId, performerId, token, location]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Processing Your Payment</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
              Redirecting to payment...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Checkout Error
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button
              onClick={() => window.history.back()}
              className="w-full"
              variant="outline"
            >
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (checkoutUrl) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="h-5 w-5" />
              Redirecting to Payment
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              You are being redirected to the payment page. If you are not
              redirected automatically, click the button below.
            </p>
            <Button
              onClick={() => (window.location.href = checkoutUrl)}
              className="w-full"
            >
              Continue to Payment
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
