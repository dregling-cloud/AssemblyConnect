import { useParams, useLocation } from "wouter";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { generateCategorySchema } from "@/lib/jsonld";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, MapPin, Clock, Users } from "lucide-react";

const CATEGORY_INFO: Record<string, { title: string; description: string; icon: string; color: string }> = {
  "black-history-month": {
    title: "Black History Month",
    description: "Educational shows celebrating African American history, culture, and achievements. Perfect for February and year-round cultural education.",
    icon: "🎭",
    color: "from-amber-50 to-orange-50",
  },
  "game-shows": {
    title: "Game Shows",
    description: "Interactive game show performances that engage students through fun, educational competition and entertainment.",
    icon: "🎮",
    color: "from-blue-50 to-cyan-50",
  },
  holidays: {
    title: "Holidays",
    description: "Holiday-themed performances for winter break, spring, and other seasonal celebrations throughout the school year.",
    icon: "🎄",
    color: "from-red-50 to-green-50",
  },
  math: {
    title: "Math",
    description: "Educational shows making mathematics engaging and fun through interactive demonstrations and problem-solving activities.",
    icon: "🔢",
    color: "from-purple-50 to-pink-50",
  },
  "red-ribbon-week": {
    title: "Red Ribbon Week",
    description: "Drug awareness and prevention-focused performances promoting healthy choices and student wellness.",
    icon: "🎗️",
    color: "from-red-50 to-rose-50",
  },
  puppets: {
    title: "Puppets",
    description: "Puppet shows and puppet-based performances that captivate young audiences with storytelling and imagination.",
    icon: "🎪",
    color: "from-yellow-50 to-amber-50",
  },
  space: {
    title: "Space",
    description: "Educational shows about space, astronomy, and science that inspire wonder and curiosity about the universe.",
    icon: "🚀",
    color: "from-slate-50 to-blue-50",
  },
};

export function CategoryLanding() {
  const { slug } = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const [categoryId, setCategoryId] = useState<number>(1);

  const categoryInfo = CATEGORY_INFO[slug || ""] || CATEGORY_INFO["black-history-month"];

  // Map slug to category ID
  useEffect(() => {
    const categoryMap: Record<string, number> = {
      "black-history-month": 1,
      "game-shows": 2,
      holidays: 3,
      math: 4,
      "red-ribbon-week": 5,
      puppets: 6,
      space: 7,
    };
    setCategoryId(categoryMap[slug || ""] || 1);
  }, [slug]);

  // Get shows for this category
  const { data: shows, isLoading } = trpc.shows.search.useQuery(
    { categoryId, limit: 50 },
    { enabled: true }
  );

  // Add JSON-LD schema to head
  useEffect(() => {
    const baseUrl = window.location.origin;
    const schema = generateCategorySchema(
      baseUrl,
      categoryInfo.title,
      slug || "",
      shows?.shows?.length || 0
    );
    
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.innerHTML = schema.__html;
    document.head.appendChild(script);
    
    return () => {
      document.head.removeChild(script);
    };
  }, [slug, categoryInfo.title, shows?.shows?.length]);

  return (
    <>
      {/* JSON-LD Schema injected in useEffect */}
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
        {/* Hero Section */}
      <div className={`bg-gradient-to-r ${categoryInfo.color} border-b border-slate-200 py-12 md:py-16`}>
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4 mb-4">
            <span className="text-5xl">{categoryInfo.icon}</span>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900">{categoryInfo.title}</h1>
              <p className="text-slate-600 mt-2">{categoryInfo.description}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Shows Grid */}
      <div className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Available Shows</h2>
          <p className="text-slate-600">
            {shows?.shows?.length || 0} {shows?.shows?.length === 1 ? "show" : "shows"} available in this category
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-6 bg-slate-200 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-slate-200 rounded w-1/2" />
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : shows?.shows && shows.shows.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {shows.shows.map((show: any) => (
              <Card key={show.id} className="hover:shadow-lg transition-shadow cursor-pointer group">
                <CardHeader>
                  <CardTitle className="group-hover:text-teal-600 transition-colors">{show.title}</CardTitle>
                  <CardDescription className="line-clamp-2">{show.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2 text-sm">
                    {show.gradeLevel && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <Users className="w-4 h-4" />
                        <span className="capitalize">{show.gradeLevel}</span>
                      </div>
                    )}
                    {show.duration && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <Clock className="w-4 h-4" />
                        <span>{show.duration}</span>
                      </div>
                    )}
                    {show.states && Array.isArray(show.states) && show.states.length > 0 && (
                      <div className="flex items-start gap-2 text-slate-600">
                        <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span>{show.states.slice(0, 3).join(", ")}{show.states.length > 3 ? "..." : ""}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    {show.gradeLevel && (
                      <Badge variant="secondary" className="text-xs">
                        {show.gradeLevel}
                      </Badge>
                    )}
                  </div>

                  <Button
                    className="w-full mt-4 bg-teal-600 hover:bg-teal-700"
                    onClick={() => navigate(`/shows/${show.slug}`)}
                  >
                    View Details
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-600 mb-4">No shows available in this category yet.</p>
            <Button variant="outline" onClick={() => navigate("/search")}>
              Browse All Shows
            </Button>
          </div>
        )}
      </div>

      {/* CTA Section */}
      <div className="bg-teal-600 text-white py-12 mt-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Book a Show?</h2>
          <p className="text-teal-100 mb-6 max-w-2xl mx-auto">
            Submit a lead request to connect with performers in this category. It's free and easy!
          </p>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => navigate("/search")}
            className="bg-white text-teal-600 hover:bg-teal-50"
          >
            Browse & Request Shows
          </Button>
        </div>
      </div>
    </div>
    </>
  );
}
