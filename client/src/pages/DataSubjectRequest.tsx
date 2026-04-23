import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";

export default function DataSubjectRequest() {
  const [, setLocation] = useLocation();
  const [formStep, setFormStep] = useState<"form" | "verification" | "success">("form");
  const [verificationToken, setVerificationToken] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const [formData, setFormData] = useState({
    requestType: "access" as "access" | "deletion",
    requestorName: "",
    requestorEmail: "",
    requestorPhone: "",
    jurisdiction: "gdpr" as "gdpr" | "ccpa" | "other",
    reason: "",
  });

  const submitMutation = trpc.dataSubjectRequest.submit.useMutation();
  const verifyMutation = trpc.dataSubjectRequest.verify.useMutation();

  useEffect(() => {
    document.title = "Data Subject Request | AssemblyConnect";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Submit a GDPR or CCPA data access or deletion request.');
    }

    // Check for verification token in URL
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (token) {
      handleVerifyFromEmail(token);
    }
  }, []);

  const handleVerifyFromEmail = async (token: string) => {
    setIsVerifying(true);
    try {
      await verifyMutation.mutateAsync({ token });
      setFormStep("success");
    } catch (error) {
      console.error("Verification failed:", error);
      setFormStep("form");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submitMutation.mutateAsync(formData);
      setVerificationToken(formData.requestorEmail);
      setFormStep("verification");
    } catch (error) {
      console.error("Submission failed:", error);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (isVerifying) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="container py-12 flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-lg text-muted-foreground">Verifying your request...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="container py-12 flex-1">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-4">Data Subject Request</h1>
            <p className="text-muted-foreground">
              Submit a request to access or delete your personal data as required by GDPR and CCPA regulations.
            </p>
          </div>

          {formStep === "form" && (
            <Card>
              <CardHeader>
                <h2 className="text-2xl font-semibold">Submit Your Request</h2>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Request Type */}
                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Request Type <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-secondary/30"
                        style={{ borderColor: formData.requestType === "access" ? "var(--primary)" : "var(--border)" }}>
                        <input
                          type="radio"
                          name="requestType"
                          value="access"
                          checked={formData.requestType === "access"}
                          onChange={handleInputChange}
                          className="w-4 h-4"
                        />
                        <span className="font-medium">Data Access</span>
                      </label>
                      <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-secondary/30"
                        style={{ borderColor: formData.requestType === "deletion" ? "var(--primary)" : "var(--border)" }}>
                        <input
                          type="radio"
                          name="requestType"
                          value="deletion"
                          checked={formData.requestType === "deletion"}
                          onChange={handleInputChange}
                          className="w-4 h-4"
                        />
                        <span className="font-medium">Data Deletion</span>
                      </label>
                    </div>
                  </div>

                  {/* Full Name */}
                  <div>
                    <label htmlFor="requestorName" className="block text-sm font-semibold mb-2">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="requestorName"
                      name="requestorName"
                      type="text"
                      placeholder="John Doe"
                      value={formData.requestorName}
                      onChange={handleInputChange}
                      required
                      maxLength={255}
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="requestorEmail" className="block text-sm font-semibold mb-2">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="requestorEmail"
                      name="requestorEmail"
                      type="email"
                      placeholder="john@example.com"
                      value={formData.requestorEmail}
                      onChange={handleInputChange}
                      required
                      maxLength={320}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      We'll send a verification link to this email
                    </p>
                  </div>

                  {/* Phone (Optional) */}
                  <div>
                    <label htmlFor="requestorPhone" className="block text-sm font-semibold mb-2">
                      Phone Number (Optional)
                    </label>
                    <Input
                      id="requestorPhone"
                      name="requestorPhone"
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      value={formData.requestorPhone}
                      onChange={handleInputChange}
                      maxLength={30}
                    />
                  </div>

                  {/* Jurisdiction */}
                  <div>
                    <label htmlFor="jurisdiction" className="block text-sm font-semibold mb-2">
                      Applicable Regulation <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="jurisdiction"
                      name="jurisdiction"
                      value={formData.jurisdiction}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-md bg-background"
                    >
                      <option value="gdpr">GDPR (European Union)</option>
                      <option value="ccpa">CCPA (California)</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {/* Reason (Optional) */}
                  <div>
                    <label htmlFor="reason" className="block text-sm font-semibold mb-2">
                      Reason for Request (Optional)
                    </label>
                    <Textarea
                      id="reason"
                      name="reason"
                      placeholder="Tell us why you're making this request..."
                      value={formData.reason}
                      onChange={handleInputChange}
                      maxLength={1000}
                      rows={4}
                    />
                  </div>

                  {/* Info Box */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
                    <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-900">
                      <p className="font-semibold mb-1">Processing Timeline</p>
                      <p>We will process your request within 30 days as required by GDPR and CCPA regulations. You'll receive a verification email to confirm your identity.</p>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={submitMutation.isPending || !formData.requestorName || !formData.requestorEmail}
                    className="w-full"
                  >
                    {submitMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Request"
                    )}
                  </Button>

                  {submitMutation.isError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-900">
                      Failed to submit request. Please try again.
                    </div>
                  )}
                </form>
              </CardContent>
            </Card>
          )}

          {formStep === "verification" && (
            <Card>
              <CardHeader>
                <h2 className="text-2xl font-semibold flex items-center gap-2">
                  <AlertCircle className="h-6 w-6 text-amber-600" />
                  Verify Your Email
                </h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  We've sent a verification email to <strong>{verificationToken}</strong>. Please check your inbox and click the verification link to confirm your request.
                </p>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-900">
                  <p className="font-semibold mb-1">Next Steps:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Check your email for the verification link</li>
                    <li>Click the link to verify your identity</li>
                    <li>We'll process your request within 30 days</li>
                  </ul>
                </div>
                <p className="text-xs text-muted-foreground">
                  The verification link will expire in 7 days.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setFormStep("form");
                    setFormData({
                      requestType: "access",
                      requestorName: "",
                      requestorEmail: "",
                      requestorPhone: "",
                      jurisdiction: "gdpr",
                      reason: "",
                    });
                  }}
                  className="w-full"
                >
                  Submit Another Request
                </Button>
              </CardContent>
            </Card>
          )}

          {formStep === "success" && (
            <Card>
              <CardHeader>
                <h2 className="text-2xl font-semibold flex items-center gap-2">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                  Request Verified
                </h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-900">
                  <p className="font-semibold mb-2">Your request has been verified successfully!</p>
                  <p>We will process your data {verifyMutation.data?.requestType === "access" ? "access" : "deletion"} request within 30 days as required by GDPR and CCPA regulations.</p>
                </div>
                <div className="space-y-2 text-sm">
                  <p><strong>What happens next:</strong></p>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>We'll review your request and verify your identity</li>
                    <li>We'll compile your personal data or process your deletion request</li>
                    <li>We'll send you a response within 30 days</li>
                  </ul>
                </div>
                <Button
                  onClick={() => setLocation("/")}
                  className="w-full"
                >
                  Return to Home
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
