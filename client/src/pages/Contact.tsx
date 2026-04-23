import { useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactForm from "@/components/ContactForm";
import { Mail, Phone, MapPin, Clock } from "lucide-react";

export default function Contact() {
  useEffect(() => {
    document.title = "Contact Us | AssemblyConnect";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Contact AssemblyConnect for inquiries, feedback, and support. Reach out to our team for questions about our educational assembly shows.');
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="container py-12 flex-1">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-12 text-center">
            <h1 className="text-4xl font-bold mb-4">Get in Touch</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Have questions about our shows, need support, or want to provide feedback? We'd love to hear from you. Fill out the form below or use one of our other contact methods.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            {/* Contact Information Cards */}
            <div className="bg-card border rounded-lg p-6">
              <div className="flex items-start gap-4">
                <Mail className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-2">Email</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    For general inquiries and support:
                  </p>
                  <a href="mailto:support@assemblyconnect.com" className="text-primary hover:underline font-medium">
                    support@assemblyconnect.com
                  </a>
                </div>
              </div>
            </div>

            <div className="bg-card border rounded-lg p-6">
              <div className="flex items-start gap-4">
                <Phone className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-2">Phone</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Call us during business hours:
                  </p>
                  <a href="tel:+1-555-123-4567" className="text-primary hover:underline font-medium">
                    +1 (555) 123-4567
                  </a>
                </div>
              </div>
            </div>

            <div className="bg-card border rounded-lg p-6">
              <div className="flex items-start gap-4">
                <Clock className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-2">Hours</h3>
                  <p className="text-sm text-muted-foreground">
                    Monday - Friday<br />
                    9:00 AM - 5:00 PM EST
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="mb-12">
            <ContactForm />
          </div>

          {/* FAQ Section */}
          <div className="bg-secondary/50 rounded-lg p-8 border">
            <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2">How quickly will I hear back?</h3>
                <p className="text-muted-foreground">
                  We typically respond to all inquiries within 24-48 business hours. For urgent matters, please call us directly during business hours.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">What if I have a technical issue?</h3>
                <p className="text-muted-foreground">
                  If you're experiencing technical difficulties with our platform, please include as much detail as possible in your message, including the device you're using, browser type, and steps to reproduce the issue.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Can I request a specific show?</h3>
                <p className="text-muted-foreground">
                  Absolutely! Use the contact form to tell us about your school's needs and preferences. Our team can help match you with the perfect performer for your students.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">How do I report a problem or complaint?</h3>
                <p className="text-muted-foreground">
                  We take all feedback seriously. Please use the contact form to describe the issue in detail, and we'll investigate and follow up with you promptly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
