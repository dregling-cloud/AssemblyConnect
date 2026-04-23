import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { US_STATES, GRADE_LEVELS } from "@shared/types";
import { Search, MapPin, GraduationCap, Clock, ArrowRight, Loader2 } from "lucide-react";
import StarRating from "@/components/StarRating";
import { useState, useMemo, useEffect } from "react";
import { useLocation, useSearch } from "wouter";

export default function SearchPage() {
  const [, setLocation] = useLocation();
  const searchParams = useSearch();
  const params = useMemo(() => new URLSearchParams(searchParams), [searchParams]);

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [categoryId, setCategoryId] = useState(params.get("category") ?? "");
  const [gradeLevel, setGradeLevel] = useState(params.get("grade") ?? "");
  const [state, setState] = useState(params.get("state") ?? "");
  const [page, setPage] = useState(0);

  const { data: categories } = trpc.categories.list.useQuery();

  const searchInput = useMemo(() => ({
    query: query || undefined,
    categoryId: categoryId ? Number(categoryId) : undefined,
    gradeLevel: gradeLevel || undefined,
    state: state || undefined,
    limit: 12,
    offset: page * 12,
  }), [query, categoryId, gradeLevel, state, page]);

  const { data, isLoading } = trpc.shows.search.useQuery(searchInput);

  // Fetch bulk rating stats for all visible shows
  const showIds = useMemo(() => data?.shows?.map((s: any) => s.id) ?? [], [data]);
  const { data: ratingStats } = trpc.reviews.bulkStats.useQuery(
    { showIds },
    { enabled: showIds.length > 0 }
  );

  useEffect(() => {
    setPage(0);
  }, [query, categoryId, gradeLevel, state]);

  const gradeLabelMap: Record<string, string> = {};
  GRADE_LEVELS.forEach(g => { gradeLabelMap[g.value] = g.label; });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <div className="container py-8">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">Browse Shows</h1>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search shows..."
              className="pl-9"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger><SelectValue placeholder="All Categories" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories?.map(c => (
                <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={gradeLevel} onValueChange={setGradeLevel}>
            <SelectTrigger><SelectValue placeholder="All Grades" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Grades</SelectItem>
              {GRADE_LEVELS.map(g => (
                <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={state} onValueChange={setState}>
            <SelectTrigger><SelectValue placeholder="All States" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All States</SelectItem>
              {US_STATES.map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Active filters */}
        {(query || (categoryId && categoryId !== "all") || (gradeLevel && gradeLevel !== "all") || (state && state !== "all")) && (
          <div className="flex flex-wrap gap-2 mb-6">
            {query && <Badge variant="secondary" className="gap-1">Search: {query} <button onClick={() => setQuery("")} className="ml-1 hover:text-destructive">&times;</button></Badge>}
            {categoryId && categoryId !== "all" && <Badge variant="secondary" className="gap-1">{categories?.find(c => c.id === Number(categoryId))?.name} <button onClick={() => setCategoryId("")} className="ml-1 hover:text-destructive">&times;</button></Badge>}
            {gradeLevel && gradeLevel !== "all" && <Badge variant="secondary" className="gap-1">{gradeLabelMap[gradeLevel]} <button onClick={() => setGradeLevel("")} className="ml-1 hover:text-destructive">&times;</button></Badge>}
            {state && state !== "all" && <Badge variant="secondary" className="gap-1">{state} <button onClick={() => setState("")} className="ml-1 hover:text-destructive">&times;</button></Badge>}
            <Button variant="ghost" size="sm" onClick={() => { setQuery(""); setCategoryId(""); setGradeLevel(""); setState(""); }}>Clear all</Button>
          </div>
        )}

        {/* Results */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : data?.shows && data.shows.length > 0 ? (
          <>
            <p className="text-sm text-muted-foreground mb-4">{data.total} show{data.total !== 1 ? "s" : ""} found</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.shows.map((show: any) => (
                <Card
                  key={show.id}
                  className="group hover:shadow-lg transition-all cursor-pointer overflow-hidden"
                  onClick={() => setLocation(`/shows/${show.slug}`)}
                >
                  {show.photoUrls && show.photoUrls.length > 0 ? (
                    <div className="h-44 bg-muted overflow-hidden">
                      <img src={show.photoUrls[0]} alt={show.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                  ) : (
                    <div className="h-44 bg-gradient-to-br from-primary/10 to-accent/20 flex items-center justify-center">
                      <GraduationCap className="h-12 w-12 text-primary/40" />
                    </div>
                  )}
                  <CardContent className="p-5">
                    <h3 className="font-semibold text-lg mb-1 group-hover:text-primary transition-colors line-clamp-1">{show.title}</h3>
                    {ratingStats?.[show.id] && ratingStats[show.id].reviewCount > 0 && (
                      <div className="mb-2">
                        <StarRating
                          rating={ratingStats[show.id].averageRating}
                          size="sm"
                          showValue
                          reviewCount={ratingStats[show.id].reviewCount}
                        />
                      </div>
                    )}
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{show.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {show.gradeLevel && show.gradeLevel !== "all" && (
                        <Badge variant="outline" className="text-xs gap-1">
                          <GraduationCap className="h-3 w-3" />
                          {gradeLabelMap[show.gradeLevel] || show.gradeLevel}
                        </Badge>
                      )}
                      {show.states && (show.states as string[]).length > 0 && (
                        <Badge variant="outline" className="text-xs gap-1">
                          <MapPin className="h-3 w-3" />
                          {(show.states as string[]).length} state{(show.states as string[]).length !== 1 ? "s" : ""}
                        </Badge>
                      )}
                      {show.duration && (
                        <Badge variant="outline" className="text-xs gap-1">
                          <Clock className="h-3 w-3" />
                          {show.duration}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {data.total > 12 && (
              <div className="flex justify-center gap-2 mt-8">
                <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button>
                <span className="flex items-center text-sm text-muted-foreground px-3">
                  Page {page + 1} of {Math.ceil(data.total / 12)}
                </span>
                <Button variant="outline" size="sm" disabled={(page + 1) * 12 >= data.total} onClick={() => setPage(p => p + 1)}>Next</Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20">
            <GraduationCap className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No shows found</h3>
            <p className="text-muted-foreground mb-4">Try adjusting your filters or search terms</p>
            <Button variant="outline" onClick={() => { setQuery(""); setCategoryId(""); setGradeLevel(""); setState(""); }}>
              Clear Filters
            </Button>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
