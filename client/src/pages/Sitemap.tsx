import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { MapPin } from "lucide-react";

export default function Sitemap() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="container py-12 flex-1">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <MapPin className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold">Sitemap</h1>
            </div>
            <p className="text-muted-foreground">
              Browse all pages and sections of AssemblyConnect
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Main Pages */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Main Pages</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div><Link href="/"><a className="text-primary hover:underline">Home</a></Link></div>
                <div><Link href="/search"><a className="text-primary hover:underline">Browse Shows</a></Link></div>
                <div><Link href="/faq/schools"><a className="text-primary hover:underline">FAQ for Schools</a></Link></div>
                <div><Link href="/faq/performers"><a className="text-primary hover:underline">FAQ for Performers</a></Link></div>
              </CardContent>
            </Card>

            {/* Categories */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Categories</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div><Link href="/category/stem"><a className="text-primary hover:underline">STEM</a></Link></div>
                <div><Link href="/category/character-education"><a className="text-primary hover:underline">Character Education</a></Link></div>
                <div><Link href="/category/reading-literacy"><a className="text-primary hover:underline">Reading / Literacy</a></Link></div>
                <div><Link href="/category/anti-bullying"><a className="text-primary hover:underline">Anti-Bullying</a></Link></div>
                <div><Link href="/category/comedy-magic"><a className="text-primary hover:underline">Comedy / Magic</a></Link></div>
                <div><Link href="/category/history"><a className="text-primary hover:underline">History</a></Link></div>
              </CardContent>
            </Card>

            {/* Performer Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">For Performers</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div><Link href="/register"><a className="text-primary hover:underline">Become a Performer</a></Link></div>
                <div><Link href="/dashboard"><a className="text-primary hover:underline">Performer Dashboard</a></Link></div>
                <div><Link href="/dashboard?tab=profile"><a className="text-primary hover:underline">Create Profile</a></Link></div>
                <div><Link href="/dashboard?tab=shows"><a className="text-primary hover:underline">My Shows</a></Link></div>
                <div><Link href="/dashboard?tab=leads"><a className="text-primary hover:underline">My Leads</a></Link></div>
                <div><Link href="/dashboard?tab=purchased"><a className="text-primary hover:underline">Purchased Leads</a></Link></div>
                <div><Link href="/dashboard?tab=archived"><a className="text-primary hover:underline">Archived Leads</a></Link></div>
                <div><Link href="/dashboard?tab=payments"><a className="text-primary hover:underline">Payments</a></Link></div>
              </CardContent>
            </Card>

            {/* Admin Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Administration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div><Link href="/admin"><a className="text-primary hover:underline">Admin Dashboard</a></Link></div>
                <div><a href="#" className="text-muted-foreground">Manage Performers (Admin Only)</a></div>
                <div><a href="#" className="text-muted-foreground">Manage Leads (Admin Only)</a></div>
                <div><a href="#" className="text-muted-foreground">View Reports (Admin Only)</a></div>
              </CardContent>
            </Card>

            {/* Account Pages */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Account</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div><Link href="/recover"><a className="text-primary hover:underline">Forgot Access?</a></Link></div>
                <div><a href="#" className="text-muted-foreground">Sign In (Redirects to Manus OAuth)</a></div>
              </CardContent>
            </Card>

            {/* Checkout Pages */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Checkout</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div><Link href="/checkout"><a className="text-primary hover:underline">Lead Purchase Checkout</a></Link></div>
                <div><Link href="/checkout-success"><a className="text-primary hover:underline">Checkout Success</a></Link></div>
                <div><Link href="/checkout-cancelled"><a className="text-primary hover:underline">Checkout Cancelled</a></Link></div>
              </CardContent>
            </Card>
          </div>

          {/* Additional Info */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Additional Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>
                <strong>Deep Linking:</strong> Dashboard tabs support direct linking. Use query parameters to link to specific tabs:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><code className="bg-muted px-2 py-1 rounded">/dashboard?tab=leads</code> - My Leads</li>
                <li><code className="bg-muted px-2 py-1 rounded">/dashboard?tab=shows</code> - My Shows</li>
                <li><code className="bg-muted px-2 py-1 rounded">/dashboard?tab=profile</code> - Profile</li>
                <li><code className="bg-muted px-2 py-1 rounded">/dashboard?tab=purchased</code> - Purchased Leads</li>
                <li><code className="bg-muted px-2 py-1 rounded">/dashboard?tab=archived</code> - Archived Leads</li>
                <li><code className="bg-muted px-2 py-1 rounded">/dashboard?tab=payments</code> - Payments</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
}
