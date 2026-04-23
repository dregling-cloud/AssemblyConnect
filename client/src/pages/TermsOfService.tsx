import { useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function TermsOfService() {
  useEffect(() => {
    document.title = "Terms of Service | AssemblyConnect";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Terms of Service for AssemblyConnect. Review our service terms, user responsibilities, and dispute resolution procedures.');
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="container py-12 flex-1">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl font-bold mb-4">Terms of Service</h1>
            <p className="text-muted-foreground">
              Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          {/* Introduction */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">1. Agreement to Terms</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                These Terms of Service ("Terms") constitute a legally binding agreement between you ("User," "you," or "your") and AssemblyConnect ("Company," "we," "us," or "our"). By accessing, browsing, or using the AssemblyConnect website and services (collectively, the "Services"), you acknowledge that you have read, understood, and agree to be bound by these Terms in their entirety.
              </p>
              <p>
                If you do not agree to these Terms, you may not use the Services. We reserve the right to modify these Terms at any time. Your continued use of the Services following any modifications constitutes your acceptance of the updated Terms.
              </p>
            </CardContent>
          </Card>

          {/* Use License */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">2. Use License</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Permission is granted to temporarily download one copy of the materials (information or software) on AssemblyConnect for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Modify or copy the materials</li>
                <li>Use the materials for any commercial purpose or for any public display</li>
                <li>Attempt to decompile or reverse engineer any software contained on the Services</li>
                <li>Remove any copyright or other proprietary notations from the materials</li>
                <li>Transfer the materials to another person or "mirror" the materials on any other server</li>
                <li>Violate any applicable laws or regulations in your use of the Services</li>
                <li>Engage in any conduct that restricts or inhibits anyone's use or enjoyment of the Services</li>
              </ul>
            </CardContent>
          </Card>

          {/* User Responsibilities */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">3. User Responsibilities</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Account Registration</h3>
                <p>
                  If you create an account on AssemblyConnect, you are responsible for maintaining the confidentiality of your account information and password. You agree to accept responsibility for all activities that occur under your account. You must notify us immediately of any unauthorized use of your account or any other breach of security.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Accurate Information</h3>
                <p>
                  You agree to provide accurate, current, and complete information during registration and to update such information to maintain its accuracy. You represent and warrant that you have the right to provide all information you submit to the Services.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Prohibited Conduct</h3>
                <p>
                  You agree not to engage in any of the following prohibited activities:
                </p>
                <ul className="list-disc pl-6 space-y-1 mt-2">
                  <li>Posting false, misleading, or defamatory content</li>
                  <li>Harassing, threatening, or abusing other users</li>
                  <li>Uploading viruses or malicious code</li>
                  <li>Attempting to gain unauthorized access to the Services</li>
                  <li>Spamming or sending unsolicited communications</li>
                  <li>Violating intellectual property rights of others</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Performer and School Obligations */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">4. Performer and School Obligations</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">For Performers</h3>
                <p>
                  Performers agree to provide accurate information about their shows, experience, and availability. Performers are responsible for maintaining their profiles and responding to inquiries from schools in a timely and professional manner. Performers agree not to solicit contact information from schools for purposes of circumventing the AssemblyConnect platform.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">For Schools</h3>
                <p>
                  Schools agree to use the Services for legitimate educational purposes only. Schools are responsible for providing accurate information about their institution and event requirements. Schools agree to communicate professionally with performers and honor any agreements made through the platform.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Intellectual Property */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">5. Intellectual Property Rights</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                All content on the Services, including text, graphics, logos, images, and software, is the property of AssemblyConnect or its content suppliers and is protected by international copyright laws. You may not reproduce, distribute, or transmit any content without our prior written permission.
              </p>
              <p>
                By submitting content to the Services, you grant AssemblyConnect a non-exclusive, royalty-free, perpetual license to use, reproduce, modify, and distribute such content for the purpose of providing and improving the Services.
              </p>
            </CardContent>
          </Card>

          {/* Limitation of Liability */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">6. Limitation of Liability</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                THE SERVICES ARE PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS. ASSEMBLYCONNECT MAKES NO WARRANTIES, EXPRESSED OR IMPLIED, REGARDING THE SERVICES, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.
              </p>
              <p>
                IN NO EVENT SHALL ASSEMBLYCONNECT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOST PROFITS, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.
              </p>
              <p>
                ASSEMBLYCONNECT'S TOTAL LIABILITY TO YOU FOR ANY CLAIM ARISING FROM OR RELATING TO THESE TERMS OR THE SERVICES SHALL NOT EXCEED THE AMOUNT YOU PAID TO ASSEMBLYCONNECT, IF ANY.
              </p>
            </CardContent>
          </Card>

          {/* Indemnification */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">7. Indemnification</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                You agree to indemnify, defend, and hold harmless AssemblyConnect and its officers, directors, employees, and agents from any and all claims, damages, losses, liabilities, and expenses (including reasonable attorney's fees) arising from or related to your use of the Services, your violation of these Terms, or your infringement of any third-party rights.
              </p>
            </CardContent>
          </Card>

          {/* Termination */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">8. Termination</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                AssemblyConnect may terminate or suspend your account and access to the Services at any time, without notice or liability, for any reason, including if you violate these Terms. Upon termination, your right to use the Services will immediately cease.
              </p>
            </CardContent>
          </Card>

          {/* Dispute Resolution */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">9. Dispute Resolution</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Informal Resolution</h3>
                <p>
                  Before initiating formal proceedings, you agree to attempt to resolve any dispute by contacting AssemblyConnect at support@assemblyconnect.com. We will attempt to resolve the dispute within thirty (30) days.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Binding Arbitration</h3>
                <p>
                  If informal resolution fails, any dispute arising from or relating to these Terms or the Services shall be resolved by binding arbitration in accordance with the rules of the American Arbitration Association (AAA). The arbitration shall be conducted in English and shall take place in the state where AssemblyConnect is located.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Class Action Waiver</h3>
                <p>
                  You agree that any arbitration or legal proceeding shall be conducted on an individual basis and not as a class action or representative action.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Governing Law */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">10. Governing Law</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                These Terms shall be governed by and construed in accordance with the laws of the United States, without regard to its conflict of law principles. Any legal action or proceeding arising under these Terms shall be exclusively subject to the jurisdiction of the federal and state courts located in the United States.
              </p>
            </CardContent>
          </Card>

          {/* Third-Party Links */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">11. Third-Party Links and Content</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                The Services may contain links to third-party websites and resources. AssemblyConnect is not responsible for the content, accuracy, or practices of these external sites. Your use of third-party websites is governed by their own terms and policies. We encourage you to review the terms and privacy policies of any third-party sites before providing personal information.
              </p>
            </CardContent>
          </Card>

          {/* Changes to Terms */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">12. Changes to These Terms</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                AssemblyConnect reserves the right to modify these Terms at any time. Changes will be effective immediately upon posting to the Services. Your continued use of the Services following the posting of revised Terms means that you accept and agree to the changes. It is your responsibility to review these Terms periodically for updates.
              </p>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">13. Contact Us</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                If you have any questions about these Terms or the Services, please contact us at:
              </p>
              <div className="space-y-2">
                <p><strong>AssemblyConnect</strong></p>
                <p>Email: <a href="mailto:legal@assemblyconnect.com" className="text-primary hover:underline">legal@assemblyconnect.com</a></p>
                <p>Support: <a href="mailto:support@assemblyconnect.com" className="text-primary hover:underline">support@assemblyconnect.com</a></p>
              </div>
            </CardContent>
          </Card>

          {/* Severability */}
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-2xl font-semibold">14. Severability</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                If any provision of these Terms is found to be invalid or unenforceable, the remaining provisions shall continue in full force and effect. The invalid provision shall be modified to the minimum extent necessary to make it valid and enforceable.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
