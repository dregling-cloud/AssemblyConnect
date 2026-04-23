/**
 * JSON-LD Structured Data Helpers
 * Generates schema.org compliant JSON-LD for improved search engine visibility
 */

export interface JSONLDScript {
  __html: string;
}

/**
 * Organization schema for homepage
 */
export function generateOrganizationSchema(baseUrl: string): JSONLDScript {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "AssemblyConnect",
    url: baseUrl,
    logo: `${baseUrl}/logo.png`,
    description: "Find the right assembly show for your school. Browse hundreds of educational performers.",
    sameAs: [
      "https://www.facebook.com/assemblyconnect",
      "https://twitter.com/assemblyconnect",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "Customer Support",
      email: "support@assemblyconnect.com",
    },
  };
  
  return {
    __html: JSON.stringify(schema),
  };
}

/**
 * Category schema for category landing pages
 */
export function generateCategorySchema(
  baseUrl: string,
  categoryName: string,
  categorySlug: string,
  performerCount: number
): JSONLDScript {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${categoryName} Assembly Shows`,
    url: `${baseUrl}/category/${categorySlug}`,
    description: `Browse ${performerCount} ${categoryName} assembly shows for schools. Find educational performers in the ${categoryName} category.`,
    mainEntity: {
      "@type": "ItemList",
      name: `${categoryName} Shows`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: `${categoryName} Assembly Shows`,
          url: `${baseUrl}/category/${categorySlug}`,
        },
      ],
    },
  };
  
  return {
    __html: JSON.stringify(schema),
  };
}

/**
 * Show schema for show detail pages
 */
export function generateShowSchema(
  baseUrl: string,
  show: {
    id: string;
    title: string;
    description: string;
    category: string;
    performerName: string;
    rating?: number;
    reviewCount?: number;
  }
): JSONLDScript {
  const schema = {
    "@context": "https://schema.org",
    "@type": "EducationalOccupationalProgram",
    name: show.title,
    description: show.description,
    url: `${baseUrl}/show/${show.id}`,
    provider: {
      "@type": "Person",
      name: show.performerName,
    },
    educationalLevel: "K-12",
    inLanguage: "en-US",
    ...(show.rating && show.reviewCount && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: show.rating.toString(),
        reviewCount: show.reviewCount.toString(),
      },
    }),
  };
  
  return {
    __html: JSON.stringify(schema),
  };
}

/**
 * BreadcrumbList schema for navigation
 */
export function generateBreadcrumbSchema(
  baseUrl: string,
  breadcrumbs: Array<{ name: string; url: string }>
): JSONLDScript {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
  
  return {
    __html: JSON.stringify(schema),
  };
}

/**
 * LocalBusiness schema for contact/about pages
 */
export function generateLocalBusinessSchema(baseUrl: string): JSONLDScript {
  const schema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "AssemblyConnect",
    description: "Educational assembly show marketplace connecting schools with performers",
    url: baseUrl,
    image: `${baseUrl}/logo.png`,
    priceRange: "$",
    areaServed: "US",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "Customer Service",
      email: "support@assemblyconnect.com",
    },
  };
  
  return {
    __html: JSON.stringify(schema),
  };
}


/**
 * BlogPosting schema for individual blog posts
 */
export function generateBlogPostingSchema(
  baseUrl: string,
  post: {
    id: number;
    title: string;
    slug: string;
    content: string;
    excerpt?: string;
    featuredImageUrl?: string;
    publishedAt?: Date | string;
    createdAt?: Date | string;
    authorName?: string;
  }
): JSONLDScript {
  const publishDate = post.publishedAt ? new Date(post.publishedAt).toISOString() : new Date().toISOString();
  const createdDate = post.createdAt ? new Date(post.createdAt).toISOString() : publishDate;

  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt || post.content.substring(0, 160),
    url: `${baseUrl}/blog/${post.slug}`,
    image: post.featuredImageUrl || `${baseUrl}/logo.png`,
    datePublished: publishDate,
    dateModified: publishDate,
    dateCreated: createdDate,
    author: {
      "@type": "Organization",
      name: post.authorName || "AssemblyConnect",
      url: baseUrl,
    },
    publisher: {
      "@type": "Organization",
      name: "AssemblyConnect",
      url: baseUrl,
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/logo.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${baseUrl}/blog/${post.slug}`,
    },
  };

  return {
    __html: JSON.stringify(schema),
  };
}

/**
 * Blog listing page schema (CollectionPage)
 */
export function generateBlogCollectionSchema(
  baseUrl: string,
  options?: {
    title?: string;
    description?: string;
    postCount?: number;
  }
): JSONLDScript {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: options?.title || "AssemblyConnect Blog",
    url: `${baseUrl}/blog`,
    description: options?.description || "Tips, insights, and best practices for assembly shows and school events",
    publisher: {
      "@type": "Organization",
      name: "AssemblyConnect",
      url: baseUrl,
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/logo.png`,
      },
    },
    ...(options?.postCount && {
      numberOfItems: options.postCount,
    }),
  };

  return {
    __html: JSON.stringify(schema),
  };
}
