import { useMemo } from "react";
import { useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Calendar, Tag, ArrowLeft, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import Markdown from "react-markdown";
import { useEffect } from "react";
import { generateBlogPostingSchema } from "@/lib/jsonld";

export default function BlogDetail() {
  const [, params] = useRoute("/blog/:slug");
  const [, setLocation] = useLocation();
  const slug = params?.slug as string;

  const { data: postData, isLoading } = trpc.blog.getBySlug.useQuery(
    { slug },
    { enabled: !!slug }
  );

  const { data: relatedPosts } = trpc.blog.getRelated.useQuery(
    { postId: postData?.post.id || 0, limit: 3 },
    { enabled: !!postData?.post.id }
  );

  const post = postData?.post;
  const categories = postData?.categories || [];
  const tags = postData?.tags || [];

  const formatDate = (date: Date | string | null) => {
    if (!date) return "";
    const d = new Date(date);
    return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  };

  // Update meta tags and JSON-LD schema
  useEffect(() => {
    if (!post) return;

    // Update page title and meta tags
    document.title = `${post.title} | AssemblyConnect Blog`;
    
    // Update meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', post.excerpt || post.content.substring(0, 160));
    }

    // Update Open Graph tags
    const updateMetaTag = (property: string, content: string) => {
      let tag = document.querySelector(`meta[property="${property}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('property', property);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    updateMetaTag('og:title', post.title);
    updateMetaTag('og:description', post.excerpt || post.content.substring(0, 160));
    updateMetaTag('og:type', 'article');
    updateMetaTag('og:url', `${window.location.origin}/blog/${post.slug}`);
    if (post.featuredImageUrl) {
      updateMetaTag('og:image', post.featuredImageUrl);
    }

    // Add Twitter Card tags
    const updateTwitterTag = (name: string, content: string) => {
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', name);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    updateTwitterTag('twitter:card', 'summary_large_image');
    updateTwitterTag('twitter:title', post.title);
    updateTwitterTag('twitter:description', post.excerpt || post.content.substring(0, 160));
    if (post.featuredImageUrl) {
      updateTwitterTag('twitter:image', post.featuredImageUrl);
    }

    // Add JSON-LD schema
    const schemaScript = document.getElementById('blog-posting-schema');
    if (schemaScript) {
      schemaScript.remove();
    }

    const schema = generateBlogPostingSchema(window.location.origin, {
      id: post.id,
      title: post.title,
      slug: post.slug,
      content: post.content,
      excerpt: post.excerpt || undefined,
      featuredImageUrl: post.featuredImageUrl || undefined,
      publishedAt: post.publishedAt || undefined,
      createdAt: post.createdAt || undefined,
      authorName: 'AssemblyConnect',
    });

    const newScript = document.createElement('script');
    newScript.id = 'blog-posting-schema';
    newScript.type = 'application/ld+json';
    newScript.innerHTML = schema.__html;
    document.head.appendChild(newScript);
  }, [post]);

  if (isLoading || !post) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="container py-16 flex-1">
          <div className="max-w-3xl mx-auto">
            <div className="h-96 bg-secondary/30 rounded-lg animate-pulse" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }



  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      {/* Article Content */}
      <article className="container py-12 flex-1">
        <div className="max-w-3xl mx-auto">
          {/* Back Button */}
          <Button
            variant="ghost"
            className="gap-2 mb-8"
            onClick={() => setLocation("/blog")}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Blog
          </Button>

          {/* Featured Image */}
          {post.featuredImageUrl && (
            <div className="mb-8 rounded-lg overflow-hidden h-96 bg-gradient-to-br from-primary/20 to-accent/20">
              <img
                src={post.featuredImageUrl}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Title */}
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">{post.title}</h1>

          {/* Meta Information */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-8 pb-8 border-b">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {formatDate(post.publishedAt)}
            </div>

            {categories.length > 0 && (
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4" />
                {categories.map(cat => cat.name).join(", ")}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="prose prose-sm md:prose-base max-w-none mb-12">
            <Markdown
              components={{
                h1: ({ children }: any) => <h1 className="text-3xl font-bold mt-8 mb-4">{children}</h1>,
                h2: ({ children }: any) => <h2 className="text-2xl font-bold mt-6 mb-3">{children}</h2>,
                h3: ({ children }: any) => <h3 className="text-xl font-bold mt-4 mb-2">{children}</h3>,
                p: ({ children }: any) => <p className="mb-4 leading-relaxed">{children}</p>,
                ul: ({ children }: any) => <ul className="list-disc list-inside mb-4 space-y-2">{children}</ul>,
                ol: ({ children }: any) => <ol className="list-decimal list-inside mb-4 space-y-2">{children}</ol>,
                li: ({ children }: any) => <li className="ml-4">{children}</li>,
                blockquote: ({ children }: any) => (
                  <blockquote className="border-l-4 border-primary pl-4 italic my-4 text-muted-foreground">
                    {children}
                  </blockquote>
                ),
                code: ({ children }: any) => (
                  <code className="bg-secondary px-2 py-1 rounded text-sm font-mono">{children}</code>
                ),
                a: ({ href, children }: any) => (
                  <a href={href} className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                ),
              }}
            >
              {post.content}
            </Markdown>
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="mb-12 pb-12 border-b">
              <h3 className="text-sm font-semibold mb-4">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {tags.map(tag => (
                  <span
                    key={tag.id}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-sm"
                  >
                    <Tag className="h-3 w-3" />
                    {tag.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Related Posts */}
          {relatedPosts && relatedPosts.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {relatedPosts.map(relatedPost => (
                  <Card
                    key={relatedPost.id}
                    className="group hover:shadow-lg transition-all cursor-pointer"
                    onClick={() => setLocation(`/blog/${relatedPost.slug}`)}
                  >
                    <CardHeader>
                      <div className="text-sm text-muted-foreground mb-2">
                        {formatDate(relatedPost.publishedAt)}
                      </div>
                      <h3 className="font-semibold group-hover:text-primary transition-colors line-clamp-2">
                        {relatedPost.title}
                      </h3>
                    </CardHeader>
                    <CardContent>
                      <Button variant="ghost" size="sm" className="gap-2">
                        Read More <ArrowRight className="h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>

      <Footer />
    </div>
  );
}
