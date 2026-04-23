import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft, HelpCircle } from "lucide-react";

export function CheckoutCancelled() {
  const [location] = useLocation();

  useEffect(() => {
    console.log("Payment cancelled from URL:", location);
  }, [location]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-red-50 px-4 py-8">
      <Card className="w-full max-w-2xl border-orange-200 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-t-lg">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-8 w-8" />
            <CardTitle className="text-2xl">Payment Cancelled</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-8">
          {/* Cancellation Message */}
          <div className="space-y-2">
            <p className="text-lg font-semibold text-gray-900">
              Your payment was not completed.
            </p>
            <p className="text-gray-600">
              No charges have been made to your account. You can try purchasing
              this lead again or browse other available leads.
            </p>
          </div>

          {/* Why This Might Happen */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
            <h3 className="font-semibold text-blue-900 flex items-center gap-2">
              <HelpCircle className="h-4 w-4" />
              Why Did This Happen?
            </h3>
            <ul className="space-y-1 text-sm text-blue-800 list-disc list-inside">
              <li>You closed the payment page</li>
              <li>Your payment method was declined</li>
              <li>The payment session expired</li>
              <li>You chose to cancel the transaction</li>
            </ul>
          </div>

          {/* What You Can Do */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-3">
            <h3 className="font-semibold text-green-900">What You Can Do Now</h3>
            <ul className="space-y-2 text-sm text-green-800">
              <li className="flex gap-2">
                <span className="h-4 w-4 flex-shrink-0 mt-0.5">→</span>
                <span>
                  <strong>Try Again:</strong> The lead is still available for
                  purchase
                </span>
              </li>
              <li className="flex gap-2">
                <span className="h-4 w-4 flex-shrink-0 mt-0.5">→</span>
                <span>
                  <strong>Check Your Payment Method:</strong> Ensure your card
                  details are correct
                </span>
              </li>
              <li className="flex gap-2">
                <span className="h-4 w-4 flex-shrink-0 mt-0.5">→</span>
                <span>
                  <strong>Browse Other Leads:</strong> View available leads in
                  your dashboard
                </span>
              </li>
            </ul>
          </div>

          {/* Important Note */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              <strong>Exclusive Lead Reminder:</strong> If this was an exclusive
              lead, you have 72 hours to purchase it before it becomes available
              to other performers at a reduced price.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button
              onClick={() => window.history.back()}
              className="flex-1 bg-orange-600 hover:bg-orange-700"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
            <Link href="/dashboard?tab=leads" asChild>
              <Button variant="outline" className="flex-1">
                View My Leads
              </Button>
            </Link>
          </div>

          {/* Support */}
          <div className="text-center text-sm text-gray-500 pt-4 border-t space-y-2">
            <p>
              Need help?{" "}
              <a href="/faq/performers" className="text-blue-600 hover:underline">
                Check our FAQ
              </a>{" "}
              or contact support.
            </p>
            <p className="text-xs text-gray-400">
              No charges have been made to your account.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
