import { useParams, useLocation } from "wouter";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ChevronRight, Grid3x3, MapPin } from "lucide-react";
import { ShowCarousel } from "@/components/ShowCarousel";

const CATEGORY_INFO: Record<string, { title: string; description: string; icon: string; color: string }> = {
  "black-history-month": {
    title: "Black History Month",
    description: "Celebrate African American history, culture, and achievements with educational performances that inspire and engage students.",
    icon: "🎭",
    color: "from-purple-600 to-purple-900",
  },
  "game-shows": {
    title: "Game Shows",
    description: "Interactive game show performances that combine entertainment with learning, perfect for assemblies and special events.",
    icon: "🎮",
    color: "from-blue-600 to-blue-900",
  },
  holidays: {
    title: "Holidays",
    description: "Festive and seasonal performances that celebrate holidays throughout the year with joy and educational value.",
    icon: "🎄",
    color: "from-red-600 to-red-900",
  },
  math: {
    title: "Math",
    description: "Engaging mathematical performances that make numbers, geometry, and problem-solving fun and accessible for all grade levels.",
    icon: "🔢",
    color: "from-green-600 to-green-900",
  },
  "red-ribbon-week": {
    title: "Red Ribbon Week",
    description: "Powerful drug awareness and prevention performances that promote healthy choices and positive decision-making.",
    icon: "🎗️",
    color: "from-red-500 to-pink-700",
  },
  puppets: {
    title: "Puppets",
    description: "Delightful puppet shows that captivate young audiences with storytelling, humor, and educational messages.",
    icon: "🎪",
    color: "from-yellow-600 to-yellow-900",
  },
  space: {
    title: "Space",
    description: "Explore the cosmos with educational space performances covering astronomy, planets, and the wonders of the universe.",
    icon: "🚀",
    color: "from-indigo-600 to-indigo-900",
  },
};

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null);

  const categoryInfo = slug ? CATEGORY_INFO[slug] : null;

  // Get category ID from slug
  const categoryId = slug ? Object.keys(CATEGORY_INFO).indexOf(slug) + 1 : null;

  // Fetch shows in this category
  const { data: shows, isLoading } = trpc.shows.search.useQuery(
    {
      categoryId: categoryId || undefined,
      gradeLevel: selectedGrade || undefined,
    },
    { enabled: !!categoryId }
  );

  if (!categoryInfo) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Category not found</h1>
          <p className="text-muted-foreground mb-4">The category you're looking for doesn't exist.</p>
          <Button onClick={() => navigate("/")}>Back to Home</Button>
        </div>
      </div>
    );
  }

  const gradeOptions = [
    { value: "pre-k", label: "Pre-K" },
    { value: "k-5", label: "K-5" },
    { value: "middle", label: "Middle School" },
    { value: "high", label: "High School" },
    { value: "all", label: "All Ages" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className={`bg-gradient-to-r ${categoryInfo.color} text-white py-12 md:py-20`}>
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4 mb-4">
            <span className="text-5xl">{categoryInfo.icon}</span>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold">{categoryInfo.title}</h1>
              <p className="text-white/80 mt-2">{categoryInfo.description}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Breadcrumbs */}
      <div className="bg-muted/50 border-b">
        <div className="container mx-auto px-4 py-3 flex items-center gap-2 text-sm">
          <button onClick={() => navigate("/")} className="text-primary hover:underline">
            Home
          </button>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
          <button onClick={() => navigate("/browse")} className="text-primary hover:underline">
            Browse Shows
          </button>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
          <span className="text-muted-foreground">{categoryInfo.title}</span>
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-background border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold mb-2">Filter by Grade Level</h2>
              <div className="flex flex-wrap gap-2">
                {gradeOptions.map((option) => (
                  <Button
                    key={option.value}
                    variant={selectedGrade === option.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedGrade(selectedGrade === option.value ? null : option.value)}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              {isLoading ? "Loading..." : `${shows?.shows?.length || 0} shows available`}
            </div>
          </div>
        </div>
      </div>

      {/* Featured Shows Carousel */}
      {shows?.shows && shows.shows.length > 0 && !selectedGrade && (
        <div className="container mx-auto px-4 py-12">
          <ShowCarousel
            shows={shows.shows
              .sort((a: any, b: any) => {
                const ratingDiff = (b.rating || 0) - (a.rating || 0);
                if (ratingDiff !== 0) return ratingDiff;
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
              })
              .slice(0, 6)
              .map((show: any) => ({
                id: show.id,
                title: show.title,
                description: show.description,
                slug: show.slug,
                rating: show.rating,
                reviewCount: show.reviewCount,
                createdAt: show.createdAt,
                featuredImageUrl: show.featuredImageUrl,
              }))}
            title="Featured Shows"
            isLoading={isLoading}
          />
        </div>
      )}

      {/* Shows Grid */}
      <div className="container mx-auto px-4 py-12">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : shows?.shows && shows.shows.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {shows.shows.map((show: any) => (
              <Card key={show.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate(`/shows/${show.slug}`)}>
                <CardHeader>
                  <CardTitle className="line-clamp-2">{show.title}</CardTitle>
                  <CardDescription className="line-clamp-2">{show.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {show.duration && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>⏱️ {show.duration}</span>
                      </div>
                    )}
                    {show.gradeLevel && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>👥 Grades: {show.gradeLevel}</span>
                      </div>
                    )}
                    {show.states && Array.isArray(show.states) && show.states.length > 0 && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span>{show.states.slice(0, 3).join(", ")}{show.states.length > 3 ? "..." : ""}</span>
                      </div>
                    )}
                    <Button className="w-full mt-4" variant="outline" onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/shows/${show.slug}`);
                    }}>
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Grid3x3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No shows available</h3>
            <p className="text-muted-foreground mb-4">Try adjusting your filters or browse other categories.</p>
            <Button onClick={() => navigate("/browse")}>Browse All Shows</Button>
          </div>
        )}
      </div>

      {/* Related Categories */}
      <div className="bg-muted/50 border-t">
        <div className="container mx-auto px-4 py-12">
          <h2 className="text-2xl font-bold mb-6">Explore Other Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(CATEGORY_INFO)
              .filter(([key]) => key !== slug)
              .slice(0, 4)
              .map(([key, info]) => (
                <button
                  key={key}
                  onClick={() => navigate(`/categories/${key}`)}
                  className="p-4 rounded-lg border hover:border-primary hover:bg-primary/5 transition-colors text-left"
                >
                  <div className="text-3xl mb-2">{info.icon}</div>
                  <h3 className="font-semibold text-sm">{info.title}</h3>
                </button>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
