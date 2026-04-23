import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const performerFAQs: FAQItem[] = [
  // Registration & Onboarding
  {
    id: "reg-1",
    category: "Registration & Onboarding",
    question: "How do I sign up as a performer on AssemblyConnect?",
    answer: "Click 'Become a Performer' in the navbar or 'Get Started' on the homepage. Sign in with your account, verify your email with a 6-digit code, then complete your profile with your name, bio, photo, and show details. Your profile will be reviewed by our team before going live.",
  },
  {
    id: "reg-2",
    category: "Registration & Onboarding",
    question: "What information do I need to provide during registration?",
    answer: "You'll need: your name, email address, professional photo, bio (100-500 words), and at least one show listing. Your show should include title, description, category, grade levels, states where you travel, travel radius, setup requirements, and duration.",
  },
  {
    id: "reg-3",
    category: "Registration & Onboarding",
    question: "How long does profile approval take?",
    answer: "Most profiles are reviewed and approved within 24-48 hours. You'll receive an email notification once your profile is approved and ready to accept lead requests.",
  },
  {
    id: "reg-4",
    category: "Registration & Onboarding",
    question: "What if my profile is rejected?",
    answer: "If your profile doesn't meet our standards, you'll receive an email explaining the reason and guidance on how to resubmit. Common reasons include incomplete information, low-quality photos, or shows that don't fit our categories.",
  },

  // Shows & Pricing
  {
    id: "show-1",
    category: "Shows & Pricing",
    question: "How many shows can I list?",
    answer: "You can list as many shows as you'd like! Each show is a separate listing that schools can browse and request. We recommend listing 3-5 different shows to maximize your visibility.",
  },
  {
    id: "show-2",
    category: "Shows & Pricing",
    question: "Can I edit my show details after posting?",
    answer: "Yes! You can edit your show title, description, category, grade levels, travel details, and other information anytime from your performer dashboard. Changes take effect immediately.",
  },
  {
    id: "show-3",
    category: "Shows & Pricing",
    question: "How do I set pricing for my shows?",
    answer: "Pricing is handled directly between you and schools through lead requests. Schools submit requests with their budget and preferred dates. You can accept, negotiate, or decline requests based on your availability and rates.",
  },
  {
    id: "show-4",
    category: "Shows & Pricing",
    question: "Can I upload photos or videos of my shows?",
    answer: "Yes! You can upload multiple photos for each show from your performer dashboard. We recommend including performance photos, setup images, and audience engagement shots to help schools visualize your show.",
  },
  {
    id: "show-5",
    category: "Shows & Pricing",
    question: "Can I add a featured image to my show?",
    answer: "Yes! Upload a featured image that will display in the carousel on category pages. Use high-quality images (jpg, png, or webp) that represent your show well. Featured images increase visibility and lead requests.",
  },

  // Lead Requests
  {
    id: "lead-1",
    category: "Lead Requests",
    question: "How do I receive lead requests from schools?",
    answer: "Once your profile is approved, schools can browse your shows and submit lead requests. You'll receive an email notification immediately with the school's name, contact information, show preferences, and their message.",
  },
  {
    id: "lead-2",
    category: "Lead Requests",
    question: "What information is included in a lead request?",
    answer: "Lead requests include: school name, contact email, phone number, requester title, preferred show dates, grade levels, number of students, and any special requirements or questions.",
  },
  {
    id: "lead-3",
    category: "Lead Requests",
    question: "How do I respond to a lead request?",
    answer: "Check your email for the lead request notification. Contact the school directly using the information provided. You can accept the booking, negotiate dates/pricing, or politely decline. All communication happens outside the platform.",
  },
  {
    id: "lead-4",
    category: "Lead Requests",
    question: "Can I see all my lead requests in one place?",
    answer: "Yes! Your performer dashboard shows all incoming lead requests with their status (new, contacted, booked). You can track which schools have requested your shows and manage your bookings.",
  },
  {
    id: "lead-5",
    category: "Lead Requests",
    question: "What if I'm not interested in a lead request?",
    answer: "You can mark lead requests as 'not interested' in your dashboard. This helps us understand your preferences and won't affect future requests from other schools.",
  },

  // Account & Support
  {
    id: "account-1",
    category: "Account & Support",
    question: "How do I reset my password?",
    answer: "Go to the login page and click 'Forgot access?' Enter your email and you'll receive a verification code. Verify your email and you'll be redirected to re-authenticate with your account.",
  },
  {
    id: "account-2",
    category: "Account & Support",
    question: "Can I deactivate my account?",
    answer: "Yes, you can deactivate your account from your profile settings. Your shows will no longer appear in search results, but schools won't be able to submit new requests. You can reactivate anytime.",
  },
  {
    id: "account-3",
    category: "Account & Support",
    question: "How do I update my profile information?",
    answer: "Go to your performer dashboard and click 'Edit Profile'. You can update your photo, bio, contact information, and other details. Changes take effect immediately.",
  },
  {
    id: "account-4",
    category: "Account & Support",
    question: "Who can see my contact information?",
    answer: "Your contact information (email, phone) is only visible to administrators and yourself. Schools cannot see your personal details—all communication flows through AssemblyConnect to protect your privacy.",
  },
  {
    id: "account-5",
    category: "Account & Support",
    question: "How do I get help with technical issues?",
    answer: "Contact our support team through the Help page or email support@assemblyconnect.com. We typically respond within 24 hours.",
  },

  // Best Practices
  {
    id: "best-1",
    category: "Best Practices",
    question: "How can I get more lead requests?",
    answer: "1) Complete your profile fully with a professional photo and detailed bio. 2) Add multiple shows across different categories. 3) Use high-quality featured images. 4) Respond to lead requests quickly and professionally. 5) Ask schools for reviews after performances.",
  },
  {
    id: "best-2",
    category: "Best Practices",
    question: "What makes a good show description?",
    answer: "Include: what the show is about, target age group, key learning outcomes, setup requirements, duration, and what makes it unique. Be specific—'Interactive math show for grades 3-5 that teaches multiplication through games' is better than 'Fun educational show'.",
  },
  {
    id: "best-3",
    category: "Best Practices",
    question: "How should I price my shows?",
    answer: "Research similar performers on the platform, consider your experience level, travel costs, and setup requirements. Most assembly shows range from $300-$1500 depending on duration, audience size, and special effects. Be flexible—schools often have budget constraints.",
  },
  {
    id: "best-4",
    category: "Best Practices",
    question: "Should I offer discounts for multiple shows?",
    answer: "Yes! Many schools book multiple shows for different grade levels. Consider offering package deals (e.g., 10% off for 2+ shows) to increase your bookings and revenue.",
  },
];

const categories = Array.from(new Set(performerFAQs.map((faq) => faq.category)));

export function PerformerFAQ() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredFAQs = performerFAQs.filter((faq) => {
    const matchesSearch =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const groupedFAQs = categories.reduce(
    (acc, category) => {
      acc[category] = filteredFAQs.filter((faq) => faq.category === category);
      return acc;
    },
    {} as Record<string, FAQItem[]>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <div className="bg-teal-600 text-white py-12">
        <div className="container max-w-4xl">
          <h1 className="text-4xl font-bold mb-4">Performer FAQ</h1>
          <p className="text-lg text-teal-100">
            Find answers to common questions about registering, managing shows, and receiving lead requests.
          </p>
        </div>
      </div>

      <div className="container max-w-4xl py-12">
        {/* Breadcrumbs */}
        <div className="mb-8 text-sm text-slate-600">
          <a href="/" className="hover:text-teal-600">
            Home
          </a>
          <span className="mx-2">/</span>
          <span>Performer FAQ</span>
        </div>

        {/* Search */}
        <div className="mb-8">
          <Input
            placeholder="Search FAQs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />
        </div>

        {/* Category Filter */}
        <div className="mb-8 flex flex-wrap gap-2">
          <Button
            variant={selectedCategory === null ? "default" : "outline"}
            onClick={() => setSelectedCategory(null)}
            className={selectedCategory === null ? "bg-teal-600 hover:bg-teal-700" : ""}
          >
            All
          </Button>
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              onClick={() => setSelectedCategory(category)}
              className={selectedCategory === category ? "bg-teal-600 hover:bg-teal-700" : ""}
            >
              {category}
            </Button>
          ))}
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {Object.entries(groupedFAQs).map(([category, faqs]) => (
            faqs.length > 0 && (
              <div key={category} className="mb-8">
                <h2 className="text-2xl font-bold mb-4 text-slate-900">{category}</h2>
                <div className="space-y-3">
                  {faqs.map((faq) => (
                    <Card
                      key={faq.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-4">
                          <CardTitle className="text-lg">{faq.question}</CardTitle>
                          <ChevronDown
                            className={`w-5 h-5 text-teal-600 flex-shrink-0 transition-transform ${
                              expandedId === faq.id ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                      </CardHeader>
                      {expandedId === faq.id && (
                        <CardContent className="pt-0">
                          <p className="text-slate-700 whitespace-pre-wrap">{faq.answer}</p>
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            )
          ))}
        </div>

        {filteredFAQs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-600 text-lg">No FAQs found matching your search.</p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory(null);
              }}
              className="mt-4"
            >
              Clear Filters
            </Button>
          </div>
        )}

        {/* CTA Section */}
        <div className="mt-16 bg-teal-50 border border-teal-200 rounded-lg p-8 text-center">
          <h3 className="text-2xl font-bold mb-4">Still have questions?</h3>
          <p className="text-slate-700 mb-6">
            Can't find the answer you're looking for? Contact our support team.
          </p>
          <Button className="bg-teal-600 hover:bg-teal-700">Contact Support</Button>
        </div>
      </div>
    </div>
  );
}
