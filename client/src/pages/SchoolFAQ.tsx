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

const schoolFAQs: FAQItem[] = [
  // Getting Started
  {
    id: "start-1",
    category: "Getting Started",
    question: "What is AssemblyConnect?",
    answer: "AssemblyConnect is a platform that connects schools with professional assembly performers. Browse hundreds of educational shows, submit requests to performers, and book assemblies directly through our platform. All communication is secure and handled through our system.",
  },
  {
    id: "start-2",
    category: "Getting Started",
    question: "Do I need to create an account to browse shows?",
    answer: "No! You can browse all available shows without an account. However, to submit lead requests to performers, you'll need to sign in with your school account.",
  },
  {
    id: "start-3",
    category: "Getting Started",
    question: "How do I sign up as a school?",
    answer: "Click 'Sign In' in the top right corner and authenticate with your school account. You'll be prompted to verify your school email and provide basic information about your school. Once verified, you can submit lead requests.",
  },
  {
    id: "start-4",
    category: "Getting Started",
    question: "Is there a cost to use AssemblyConnect?",
    answer: "AssemblyConnect is free for schools to use. You only pay the performer's fee if you book an assembly. There are no platform fees or subscription costs.",
  },

  // Browsing & Searching
  {
    id: "browse-1",
    category: "Browsing & Searching",
    question: "How do I find shows for my school?",
    answer: "Use the search bar on the homepage to search by topic (e.g., 'math', 'history'), or browse shows by category. You can filter by grade level, states where performers travel, and other preferences.",
  },
  {
    id: "browse-2",
    category: "Browsing & Searching",
    question: "What categories of shows are available?",
    answer: "We offer shows in: Black History Month, Game Shows, Holidays, Math, Red Ribbon Week, Puppets, Space, and many more. Each category has dedicated landing pages with featured shows and recommendations.",
  },
  {
    id: "browse-3",
    category: "Browsing & Searching",
    question: "Can I filter shows by grade level?",
    answer: "Yes! Each show lists the grade levels it's designed for (e.g., K-2, 3-5, 6-8, 9-12). Use the grade level filter to find shows appropriate for your students.",
  },
  {
    id: "browse-4",
    category: "Browsing & Searching",
    question: "Can I see performer information?",
    answer: "You can see show details, descriptions, and ratings. For privacy and security reasons, performer contact information is not publicly visible. All communication with performers happens through AssemblyConnect.",
  },
  {
    id: "browse-5",
    category: "Browsing & Searching",
    question: "Can I save my favorite shows?",
    answer: "Currently, you can browse and request shows directly. We're working on adding a 'Save Favorites' feature to help you bookmark shows for later.",
  },

  // Submitting Requests
  {
    id: "request-1",
    category: "Submitting Requests",
    question: "How do I submit a lead request for a show?",
    answer: "Find a show you're interested in and click 'Request Show'. Fill out the form with your school information, preferred dates, number of students, grade levels, and any special requests. Submit the request and the performer will contact you directly.",
  },
  {
    id: "request-2",
    category: "Submitting Requests",
    question: "What information do I need to provide in a request?",
    answer: "You'll need to provide: school name, contact email, phone number, your title/role, preferred performance dates, number of students, grade levels, and any special requirements (e.g., outdoor venue, specific learning objectives).",
  },
  {
    id: "request-3",
    category: "Submitting Requests",
    question: "Can I request multiple shows?",
    answer: "Yes! You can submit requests for as many shows as you'd like. Many schools book multiple assemblies for different grade levels or throughout the school year.",
  },
  {
    id: "request-4",
    category: "Submitting Requests",
    question: "How quickly will I hear back from a performer?",
    answer: "Most performers respond within 24-48 hours. They'll contact you directly using the email and phone number you provided in your request to discuss dates, pricing, and logistics.",
  },
  {
    id: "request-5",
    category: "Submitting Requests",
    question: "What if I don't hear back from a performer?",
    answer: "If you don't receive a response within 48 hours, try submitting another request or contacting a different performer with a similar show. Some performers may be unavailable during certain periods.",
  },

  // Pricing & Booking
  {
    id: "price-1",
    category: "Pricing & Booking",
    question: "How much do assemblies cost?",
    answer: "Pricing varies by performer and show. Most assembly shows range from $300-$1500 depending on duration, audience size, and special effects. Performers will discuss pricing directly with you when they respond to your request.",
  },
  {
    id: "price-2",
    category: "Pricing & Booking",
    question: "Can I negotiate pricing?",
    answer: "Yes! Pricing is negotiable between you and the performer. Mention your budget in your request, and performers can often work with you to find a solution.",
  },
  {
    id: "price-3",
    category: "Pricing & Booking",
    question: "Are there discounts for multiple shows?",
    answer: "Many performers offer discounts when you book multiple shows. Ask about package deals when submitting your request.",
  },
  {
    id: "price-4",
    category: "Pricing & Booking",
    question: "What's included in the performance fee?",
    answer: "Typically, the performance fee includes the show itself, basic setup/teardown, and travel within the performer's stated travel radius. Ask about what's included when discussing pricing.",
  },
  {
    id: "price-5",
    category: "Pricing & Booking",
    question: "Do I need to pay upfront?",
    answer: "Payment terms are negotiated directly with the performer. Some may require a deposit to hold the date, while others may bill after the performance. Discuss this when confirming your booking.",
  },

  // Technical & Support
  {
    id: "tech-1",
    category: "Technical & Support",
    question: "What if I forget my password?",
    answer: "Click 'Forgot access?' on the login page. Enter your email and you'll receive a verification code. Verify your email and you'll be able to re-authenticate with your account.",
  },
  {
    id: "tech-2",
    category: "Technical & Support",
    question: "Can I update my school information?",
    answer: "Yes! Go to your account settings to update your school name, contact information, and other details. Changes take effect immediately.",
  },
  {
    id: "tech-3",
    category: "Technical & Support",
    question: "How do I track my requests?",
    answer: "Your dashboard shows all submitted requests with their status (new, contacted, booked). You can see which performers have responded and manage all your bookings in one place.",
  },
  {
    id: "tech-4",
    category: "Technical & Support",
    question: "Is my school information secure?",
    answer: "Yes! Your school information is only shared with performers when you submit a request. We use industry-standard security to protect all data. Performer contact information is never shared with schools.",
  },
  {
    id: "tech-5",
    category: "Technical & Support",
    question: "How do I get help with technical issues?",
    answer: "Contact our support team through the Help page or email support@assemblyconnect.com. We typically respond within 24 hours.",
  },

  // Best Practices
  {
    id: "best-1",
    category: "Best Practices",
    question: "When should I submit requests for assemblies?",
    answer: "Submit requests 4-8 weeks in advance to give performers time to check their availability and plan logistics. Last-minute requests may be available but are less likely to be approved.",
  },
  {
    id: "best-2",
    category: "Best Practices",
    question: "What information helps performers respond faster?",
    answer: "Be specific about: your preferred dates (with backup options), number of students, grade levels, any special requirements, and your budget. The more details you provide, the faster performers can respond.",
  },
  {
    id: "best-3",
    category: "Best Practices",
    question: "How do I choose between similar shows?",
    answer: "Read show descriptions carefully, check ratings and reviews, look at featured images, and consider the performer's experience. Don't hesitate to submit requests to multiple performers to compare options.",
  },
  {
    id: "best-4",
    category: "Best Practices",
    question: "What should I ask performers about before booking?",
    answer: "Ask about: setup/teardown time, technical requirements (projector, sound system), audience size limits, cancellation policy, and what happens if they get sick. Get everything in writing.",
  },
  {
    id: "best-5",
    category: "Best Practices",
    question: "Can I leave reviews for performers?",
    answer: "Yes! After your assembly, you can leave a review and rating to help other schools make decisions. Your feedback helps performers improve and helps us maintain quality on the platform.",
  },
];

const categories = Array.from(new Set(schoolFAQs.map((faq) => faq.category)));

export function SchoolFAQ() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredFAQs = schoolFAQs.filter((faq) => {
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
      <div className="bg-blue-600 text-white py-12">
        <div className="container max-w-4xl">
          <h1 className="text-4xl font-bold mb-4">School FAQ</h1>
          <p className="text-lg text-blue-100">
            Find answers to common questions about browsing shows, submitting requests, and booking assemblies.
          </p>
        </div>
      </div>

      <div className="container max-w-4xl py-12">
        {/* Breadcrumbs */}
        <div className="mb-8 text-sm text-slate-600">
          <a href="/" className="hover:text-blue-600">
            Home
          </a>
          <span className="mx-2">/</span>
          <span>School FAQ</span>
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
            className={selectedCategory === null ? "bg-blue-600 hover:bg-blue-700" : ""}
          >
            All
          </Button>
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              onClick={() => setSelectedCategory(category)}
              className={selectedCategory === category ? "bg-blue-600 hover:bg-blue-700" : ""}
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
                            className={`w-5 h-5 text-blue-600 flex-shrink-0 transition-transform ${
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
        <div className="mt-16 bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
          <h3 className="text-2xl font-bold mb-4">Ready to find your next assembly?</h3>
          <p className="text-slate-700 mb-6">
            Browse hundreds of shows and submit requests to performers today.
          </p>
          <Button className="bg-blue-600 hover:bg-blue-700">Browse Shows</Button>
        </div>
      </div>
    </div>
  );
}
