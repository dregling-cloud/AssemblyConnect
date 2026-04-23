import { useEffect, useState } from "react";
import { useLocation, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Mail, Download } from "lucide-react";

export function CheckoutSuccess() {
  const [location] = useLocation();
  const [leadInfo, setLeadInfo] = useState<{
    showTitle?: string;
    city?: string;
    state?: string;
  } | null>(null);

  // Extract session ID from URL
  const searchParams = new URLSearchParams(location.split("?")[1]);
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    // In a real implementation, you could fetch session details from the backend
    // For now, we'll just show a success message
    if (sessionId) {
      console.log("Payment successful for session:", sessionId);
    }
  }, [sessionId]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50 px-4 py-8">
      <Card className="w-full max-w-2xl border-green-200 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-t-lg">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8" />
            <CardTitle className="text-2xl">Payment Successful!</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-8">
          {/* Success Message */}
          <div className="space-y-2">
            <p className="text-lg font-semibold text-gray-900">
              Thank you for your purchase!
            </p>
            <p className="text-gray-600">
              Your payment has been processed successfully. You should receive
              an email shortly with the complete school contact information.
            </p>
          </div>

          {/* What's Next */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
            <h3 className="font-semibold text-blue-900">What's Next?</h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li className="flex gap-2">
                <Mail className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>
                  Check your email for the school's contact information
                </span>
              </li>
              <li className="flex gap-2">
                <span className="h-4 w-4 flex-shrink-0 mt-0.5 text-center">
                  ✓
                </span>
                <span>Contact the school directly to discuss your show</span>
              </li>
              <li className="flex gap-2">
                <span className="h-4 w-4 flex-shrink-0 mt-0.5 text-center">
                  ✓
                </span>
                <span>Negotiate rates and dates outside the platform</span>
              </li>
            </ul>
          </div>

          {/* Important Note */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-sm text-amber-900">
              <strong>Note:</strong> AssemblyConnect facilitates the connection
              between you and schools. All negotiations regarding rates, dates,
              and show details happen directly between you and the school.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Link href="/dashboard?tab=purchased" asChild>
              <Button className="flex-1 bg-green-600 hover:bg-green-700">
                <Download className="h-4 w-4 mr-2" />
                View Purchased Leads
              </Button>
            </Link>
            <Link href="/dashboard?tab=leads" asChild>
              <Button variant="outline" className="flex-1">
                Browse More Leads
              </Button>
            </Link>
          </div>

          {/* Support */}
          <div className="text-center text-sm text-gray-500 pt-4 border-t">
            <p>
              Have questions? Check our{" "}
              <a href="/faq/performers" className="text-blue-600 hover:underline">
                FAQ
              </a>{" "}
              or contact support.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
