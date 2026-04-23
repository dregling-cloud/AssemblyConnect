import { useEffect } from "react";
import { Link } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function PrivacyPolicy() {
  useEffect(() => {
    document.title = "Privacy Policy | AssemblyConnect";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Privacy Policy for AssemblyConnect. Learn how we collect, use, and protect your data.');
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="container py-12 flex-1">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl font-bold mb-4">Privacy Policy</h1>
            <p className="text-muted-foreground">
              Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          {/* Introduction */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">Introduction</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                AssemblyConnect ("we," "us," "our," or "Company") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website and use our services.
              </p>
              <p>
                Please read this Privacy Policy carefully. If you do not agree with our policies and practices, please do not use our Services. By accessing and using AssemblyConnect, you acknowledge that you have read, understood, and agree to be bound by all the provisions of this Privacy Policy.
              </p>
            </CardContent>
          </Card>

          {/* Data Collection */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">1. Information We Collect</h2>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Information You Provide Directly</h3>
                <ul className="space-y-3 text-sm">
                  <li className="flex gap-3">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Account Information:</strong> When you create an account, we collect your name, email address, password, school/organization name, phone number, and location.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Profile Information:</strong> For performers, we collect details about your shows, experience, pricing, availability, and performance categories.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Communication Data:</strong> When you contact us, send inquiries, or communicate with other users through our platform, we collect and store that information.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Payment Information:</strong> When you make purchases or payments, we collect billing address, payment method details (processed securely through third-party providers), and transaction history.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Support Requests:</strong> When you contact our support team, we collect information about your inquiry, including any attachments or documents you provide.</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Information Collected Automatically</h3>
                <ul className="space-y-3 text-sm">
                  <li className="flex gap-3">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Usage Data:</strong> We collect information about how you interact with our Services, including pages visited, search queries, clicks, time spent on pages, and referral sources.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Device Information:</strong> We collect information about your device, including device type, operating system, browser type, IP address, and unique device identifiers.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Location Data:</strong> We may collect approximate location information based on IP address or, with your permission, precise location data.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Cookies and Tracking:</strong> We use cookies, web beacons, and similar tracking technologies to enhance your experience and analyze usage patterns.</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Information from Third Parties</h3>
                <ul className="space-y-3 text-sm">
                  <li className="flex gap-3">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Social Media:</strong> If you link your social media account to AssemblyConnect, we collect information from those platforms as authorized by you.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Payment Processors:</strong> We receive transaction information from payment processing partners.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Analytics Providers:</strong> We receive aggregated analytics data from third-party analytics services.</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Data Usage */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">2. How We Use Your Information</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>We use the information we collect for the following purposes:</p>
              <ul className="space-y-3 text-sm">
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Service Delivery:</strong> To provide, maintain, and improve our Services, including processing transactions and sending related information.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Communication:</strong> To send you service-related announcements, updates, security alerts, and support messages.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Personalization:</strong> To tailor content, recommendations, and features based on your preferences and usage patterns.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Marketing:</strong> To send promotional emails, newsletters, and marketing communications (you can opt-out at any time).</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Analytics:</strong> To analyze usage patterns, understand user behavior, and improve our Services.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Security:</strong> To detect, prevent, and address fraud, abuse, and security incidents.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Legal Compliance:</strong> To comply with applicable laws, regulations, and legal processes.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Customer Support:</strong> To respond to your inquiries, resolve disputes, and provide support.</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Data Sharing */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">3. How We Share Your Information</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>We may share your information in the following circumstances:</p>
              <ul className="space-y-3 text-sm">
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Service Providers:</strong> With third-party vendors who perform services on our behalf (payment processors, analytics providers, hosting providers).</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Other Users:</strong> Your profile information and performance details may be visible to other users of our platform as part of the service.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Legal Requirements:</strong> When required by law, court order, or government request.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Consent:</strong> With your explicit consent for other purposes.</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* User Rights */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">4. Your Privacy Rights and Choices</h2>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Access and Portability</h3>
                <p className="text-sm">
                  You have the right to access your personal information and receive a copy of your data in a portable format. You can download your information from your account settings or contact us for assistance.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Correction and Updates</h3>
                <p className="text-sm">
                  You can update, correct, or modify your account information at any time through your account settings. If you need assistance, please contact our support team.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Deletion</h3>
                <p className="text-sm">
                  You have the right to request deletion of your account and associated personal information. We will delete your data within 30 days, except where we are required to retain it for legal or business purposes.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Marketing Communications</h3>
                <p className="text-sm">
                  You can opt-out of promotional emails and marketing communications by clicking the "Unsubscribe" link in any email or adjusting your notification preferences in your account settings.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Cookie Management</h3>
                <p className="text-sm">
                  You can control cookie preferences through your browser settings. Most browsers allow you to refuse cookies or alert you when cookies are being sent. Note that disabling cookies may affect the functionality of our Services.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Do Not Track</h3>
                <p className="text-sm">
                  Some browsers include a "Do Not Track" feature. Our Services do not currently respond to Do Not Track signals, but you can use other tools to control data collection as described above.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">California Privacy Rights (CCPA)</h3>
                <p className="text-sm">
                  If you are a California resident, you have additional rights under the California Consumer Privacy Act (CCPA), including the right to know, delete, and opt-out of the sale of personal information. Contact us at support@assemblyconnect.com to exercise these rights.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">European Privacy Rights (GDPR)</h3>
                <p className="text-sm">
                  If you are located in the European Union, you have rights under the General Data Protection Regulation (GDPR), including access, rectification, erasure, and data portability. Contact us to exercise these rights.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Data Security */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">5. Data Security</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                We implement appropriate technical, administrative, and physical security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. These measures include:
              </p>
              <ul className="space-y-3 text-sm">
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span>Encryption of data in transit and at rest</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span>Secure authentication mechanisms and password protection</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span>Regular security audits and vulnerability assessments</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span>Limited access to personal information on a need-to-know basis</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span>Employee training on data protection and privacy practices</span>
                </li>
              </ul>
              <p className="text-sm mt-4">
                However, no method of transmission over the Internet or electronic storage is completely secure. While we strive to protect your information, we cannot guarantee absolute security. You are responsible for maintaining the confidentiality of your account credentials.
              </p>
            </CardContent>
          </Card>

          {/* Data Retention */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">6. Data Retention</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                We retain your personal information for as long as necessary to provide our Services and fulfill the purposes outlined in this Privacy Policy. Retention periods vary depending on the type of information and the purposes for which we use it:
              </p>
              <ul className="space-y-3 text-sm">
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Account Information:</strong> Retained for the duration of your account and for 2 years after account deletion.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Transaction Data:</strong> Retained for 7 years for tax and legal compliance purposes.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Marketing Data:</strong> Retained until you unsubscribe or request deletion.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Usage Analytics:</strong> Retained for 12 months for analysis and improvement purposes.</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Third-Party Links */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">7. Third-Party Links and Services</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Our Services may contain links to third-party websites and services that are not operated by AssemblyConnect. This Privacy Policy does not apply to third-party services, and we are not responsible for their privacy practices. We encourage you to review the privacy policies of any third-party services before providing your information.
              </p>
            </CardContent>
          </Card>

          {/* Children's Privacy */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">8. Children's Privacy</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                AssemblyConnect is not intended for children under the age of 13. We do not knowingly collect personal information from children under 13. If we become aware that we have collected information from a child under 13, we will take steps to delete such information and terminate the child's account. If you believe we have collected information from a child under 13, please contact us immediately.
              </p>
            </CardContent>
          </Card>

          {/* Policy Changes */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">9. Changes to This Privacy Policy</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                We may update this Privacy Policy from time to time to reflect changes in our practices, technology, legal requirements, or other factors. We will notify you of material changes by posting the updated Privacy Policy on our website and updating the "Last Updated" date. Your continued use of our Services after such modifications constitutes your acceptance of the updated Privacy Policy.
              </p>
            </CardContent>
          </Card>

          {/* Contact */}
          <Card>
            <CardHeader>
              <h2 className="text-2xl font-semibold">10. Contact Us</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                If you have questions, concerns, or requests regarding this Privacy Policy or our privacy practices, please contact us at:
              </p>
              <div className="bg-secondary/30 p-4 rounded-lg space-y-2 text-sm">
                <p><strong>AssemblyConnect</strong></p>
                <p>Email: <a href="mailto:privacy@assemblyconnect.com" className="text-primary hover:underline">privacy@assemblyconnect.com</a></p>
                <p>Support: <a href="mailto:support@assemblyconnect.com" className="text-primary hover:underline">support@assemblyconnect.com</a></p>
              </div>
              <p className="text-sm text-muted-foreground">
                We will respond to your request within 30 days or as required by applicable law.
              </p>
              <div className="mt-6 pt-6 border-t">
                <p className="font-semibold mb-3">Submit a Data Subject Request</p>
                <p className="text-sm text-muted-foreground mb-4">
                  To submit a formal GDPR or CCPA data access or deletion request, please use our dedicated form:
                </p>
                <Link href="/data-request">
                  <Button className="w-full">Submit Data Request</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
