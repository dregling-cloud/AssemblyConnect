import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { generateOrganizationSchema } from "@/lib/jsonld";
import { Search, Star, Shield, Clock, ArrowRight, GraduationCap, Sparkles, BookOpen, Laugh, Landmark, Microscope } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  "stem": <Microscope className="h-8 w-8" />,
  "anti-bullying": <Shield className="h-8 w-8" />,
  "character-education": <Star className="h-8 w-8" />,
  "comedy-magic": <Laugh className="h-8 w-8" />,
  "history": <Landmark className="h-8 w-8" />,
  "reading-literacy": <BookOpen className="h-8 w-8" />,
};

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: categories } = trpc.categories.list.useQuery();

  // Add Organization schema to homepage
  useEffect(() => {
    const baseUrl = window.location.origin;
    const schema = generateOrganizationSchema(baseUrl);
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.innerHTML = schema.__html;
    document.head.appendChild(script);
    return () => {
      document.head.removeChild(script);
    };
  }, []);

  const handleSearch = () => {
    setLocation(`/search${searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ""}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/20">
        <div className="container py-20 md:py-28 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              Trusted by schools nationwide
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-tight mb-6">
              Find the Right Assembly Show with AssemblyConnect
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              Browse hundreds of educational assembly performers. Request information for free and connect with the right show for your students.
            </p>

            {/* Search bar */}
            <div className="flex gap-2 max-w-xl mx-auto">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search shows, topics, or performers..."
                  className="pl-10 h-12 text-base"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSearch()}
                />
              </div>
              <Button size="lg" className="h-12 px-6" onClick={handleSearch}>
                Search
              </Button>
            </div>
          </div>
        </div>
        {/* Decorative shapes */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/30 rounded-full translate-y-1/2 -translate-x-1/3 blur-3xl" />
      </section>

      {/* Categories */}
      <section className="container py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-3">Browse by Category</h2>
          <p className="text-muted-foreground">Find the type of assembly show that fits your school's needs</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories?.map(cat => (
            <Card
              key={cat.id}
              className="group hover:shadow-lg hover:border-primary/30 transition-all cursor-pointer"
              onClick={() => setLocation(`/search?category=${cat.id}`)}
            >
              <CardContent className="flex flex-col items-center text-center p-6 gap-3">
                <div className="h-14 w-14 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  {CATEGORY_ICONS[cat.slug] || <GraduationCap className="h-8 w-8" />}
                </div>
                <span className="font-medium text-sm">{cat.name}</span>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-secondary/40 py-16">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-3">How It Works</h2>
            <p className="text-muted-foreground">Three simple steps to book the right assembly for your school</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { step: "1", title: "Browse Shows", desc: "Search by category, grade level, or state to find the right assembly show for your students.", icon: <Search className="h-6 w-6" /> },
              { step: "2", title: "Request Info", desc: "Submit a free inquiry with your school details. No commitment required.", icon: <BookOpen className="h-6 w-6" /> },
              { step: "3", title: "Get Connected", desc: "The performer receives your request and reaches out to discuss dates and details.", icon: <Star className="h-6 w-6" /> },
            ].map(item => (
              <div key={item.step} className="text-center">
                <div className="h-14 w-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  {item.step}
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA for performers */}
      <section className="container py-16">
        <Card className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-0">
          <CardContent className="flex flex-col md:flex-row items-center justify-between gap-6 p-8 md:p-12">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold mb-2">Are You a Performer?</h2>
              <p className="text-primary-foreground/80 text-lg">
                List your shows, receive leads from schools, and grow your business.
              </p>
            </div>
            <Button
              size="lg"
              variant="secondary"
              className="shrink-0"
              onClick={() => setLocation("/register")}
            >
              Get Started <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </section>

      <Footer />
    </div>
  );
}
