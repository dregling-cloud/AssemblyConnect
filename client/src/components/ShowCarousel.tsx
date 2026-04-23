import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";

interface CarouselShow {
  id: number;
  title: string;
  description: string;
  slug: string;
  rating?: number;
  reviewCount?: number;
  createdAt: Date;
  featuredImageUrl?: string;
}

interface ShowCarouselProps {
  shows: CarouselShow[];
  title?: string;
  isLoading?: boolean;
}

export function ShowCarousel({ shows, title = "Featured Shows", isLoading = false }: ShowCarouselProps) {
  const [, navigate] = useLocation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(3);

  // Update items per view based on screen size
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setItemsPerView(1);
      } else if (window.innerWidth < 1024) {
        setItemsPerView(2);
      } else {
        setItemsPerView(3);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const maxIndex = Math.max(0, shows.length - itemsPerView);

  const handlePrev = () => {
    setCurrentIndex(Math.max(0, currentIndex - 1));
  };

  const handleNext = () => {
    setCurrentIndex(Math.min(maxIndex, currentIndex + 1));
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, maxIndex]);

  if (isLoading) {
    return (
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-6">{title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(itemsPerView)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-slate-200 rounded w-3/4 mb-2" />
                <div className="h-4 bg-slate-200 rounded w-1/2" />
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!shows || shows.length === 0) {
    return null;
  }

  const visibleShows = shows.slice(currentIndex, currentIndex + itemsPerView);

  return (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">{title}</h2>
        {shows.length > itemsPerView && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="gap-1"
              aria-label="Previous shows"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Previous</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleNext}
              disabled={currentIndex === maxIndex}
              className="gap-1"
              aria-label="Next shows"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Carousel */}
      <div className="overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleShows.map((show) => (
            <Card
              key={show.id}
              className="hover:shadow-lg transition-shadow cursor-pointer group relative overflow-hidden"
              onClick={() => navigate(`/shows/${show.slug}`)}
            >
              {/* Featured image */}
              {show.featuredImageUrl && (
                <div className="relative w-full h-48 bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
                  <img
                    src={show.featuredImageUrl}
                    alt={show.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}

              {/* Featured badge */}
              <div className="absolute top-2 right-2 bg-amber-500 text-white px-3 py-1 rounded-full text-xs font-semibold z-10">
                ⭐ Featured
              </div>

              <CardHeader>
                <CardTitle className="group-hover:text-teal-600 transition-colors line-clamp-2">
                  {show.title}
                </CardTitle>
                <CardDescription className="line-clamp-2">{show.description}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Rating */}
                {show.rating && (
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.round(show.rating!) ? "fill-amber-400 text-amber-400" : "text-slate-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-slate-700">
                      {show.rating.toFixed(1)}
                    </span>
                    {show.reviewCount && (
                      <span className="text-xs text-slate-500">({show.reviewCount} reviews)</span>
                    )}
                  </div>
                )}

                {/* New badge */}
                {show.createdAt && (
                  <div>
                    {isNew(show.createdAt) && (
                      <div className="inline-block bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-semibold">
                        🆕 New
                      </div>
                    )}
                  </div>
                )}

                <Button
                  className="w-full mt-4 bg-teal-600 hover:bg-teal-700"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/shows/${show.slug}`);
                  }}
                >
                  View Details
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Carousel indicators */}
      {shows.length > itemsPerView && (
        <div className="flex justify-center gap-2 mt-6">
          {[...Array(Math.ceil(shows.length / itemsPerView))].map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i * itemsPerView)}
              className={`w-2 h-2 rounded-full transition-colors ${
                i === Math.floor(currentIndex / itemsPerView) ? "bg-teal-600" : "bg-slate-300"
              }`}
              aria-label={`Go to carousel page ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Helper function to check if show was added in last 7 days
function isNew(createdAt: Date): boolean {
  const now = new Date();
  const created = new Date(createdAt);
  const diffTime = Math.abs(now.getTime() - created.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays <= 7;
}
