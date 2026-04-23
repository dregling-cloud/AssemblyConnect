import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Search, Calendar, Tag, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { generateBlogCollectionSchema } from "@/lib/jsonld";

export default function Blog() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(0);

  const { data: blogData } = trpc.blog.list.useQuery({
    limit: 9,
    offset: currentPage * 9,
    search: searchQuery || undefined,
  });

  const { data: categories } = trpc.blog.categories.useQuery();

  const posts = blogData?.posts || [];
  const total = blogData?.total || 0;
  const totalPages = Math.ceil(total / 9);

  const filteredPosts = useMemo(() => {
    if (!selectedCategory) return posts;
    return posts.filter(post => {
      // This is a simplified filter - in production, you'd want category data with posts
      return true;
    });
  }, [posts, selectedCategory]);

  const formatDate = (date: Date | string | null) => {
    if (!date) return "";
    const d = new Date(date);
    return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  };

  useEffect(() => {
    document.title = "Blog | AssemblyConnect";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', 'Tips, insights, and best practices for assembly shows and school events.');
    }
    const schema = generateBlogCollectionSchema(window.location.origin, { postCount: total });
    let schemaScript = document.getElementById('blog-collection-schema');
    if (schemaScript) schemaScript.remove();
    schemaScript = document.createElement('script');
    schemaScript.id = 'blog-collection-schema';
    (schemaScript as HTMLScriptElement).type = 'application/ld+json';
    schemaScript.innerHTML = schema.__html;
    document.head.appendChild(schemaScript);
  }, [total]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-accent/10 py-16">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
              AssemblyConnect Blog
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Tips, insights, and best practices for assembly shows and school events
            </p>

            {/* Search Bar */}
            <div className="flex gap-2 max-w-md mx-auto">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search articles..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={e => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(0);
                  }}
                />
              </div>
              <Button>Search</Button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Filter */}
      {categories && categories.length > 0 && (
        <section className="border-b bg-secondary/30 py-6">
          <div className="container">
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedCategory === null ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setSelectedCategory(null);
                  setCurrentPage(0);
                }}
              >
                All Articles
              </Button>
              {categories.map(cat => (
                <Button
                  key={cat.id}
                  variant={selectedCategory === cat.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setCurrentPage(0);
                  }}
                >
                  {cat.name}
                </Button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog Posts Grid */}
      <section className="container py-16 flex-1">
        {filteredPosts.length > 0 ? (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {filteredPosts.map(post => (
                <Card
                  key={post.id}
                  className="group hover:shadow-lg transition-all cursor-pointer overflow-hidden flex flex-col"
                  onClick={() => setLocation(`/blog/${post.slug}`)}
                >
                  {/* Featured Image */}
                  {post.featuredImageUrl && (
                    <div className="h-48 bg-gradient-to-br from-primary/20 to-accent/20 overflow-hidden">
                      <img
                        src={post.featuredImageUrl}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}

                  <CardHeader className="flex-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <Calendar className="h-4 w-4" />
                      {formatDate(post.publishedAt)}
                    </div>
                    <h3 className="text-lg font-semibold group-hover:text-primary transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                  </CardHeader>

                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {post.excerpt || post.content.substring(0, 100)}...
                    </p>
                    <Button variant="ghost" size="sm" className="gap-2">
                      Read More <ArrowRight className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2">
                <Button
                  variant="outline"
                  disabled={currentPage === 0}
                  onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                >
                  Previous
                </Button>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <Button
                    key={i}
                    variant={currentPage === i ? "default" : "outline"}
                    onClick={() => setCurrentPage(i)}
                  >
                    {i + 1}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  disabled={currentPage === totalPages - 1}
                  onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground">No blog posts found</p>
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
