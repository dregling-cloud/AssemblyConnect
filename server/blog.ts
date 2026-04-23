import { getDb } from "./db";
import {
  blogPosts, BlogPost, InsertBlogPost,
  blogCategories, BlogCategory, InsertBlogCategory,
  blogTags, BlogTag, InsertBlogTag,
  blogPostCategories, BlogPostCategory,
  blogPostTags, BlogPostTag,
} from "../drizzle/schema";
import { eq, and, desc, like, inArray } from "drizzle-orm";

// Helper to slugify strings
function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

// ─── Blog Posts ───────────────────────────────────────────────────────────────

export async function createBlogPost(input: {
  title: string;
  content: string;
  excerpt?: string;
  featuredImageUrl?: string;
  authorId: number;
  categoryIds?: number[];
  tagIds?: number[];
  published?: boolean;
  publishedAt?: Date;
}): Promise<BlogPost> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const slug = slugify(input.title);
  
  const result = await db.insert(blogPosts).values({
    title: input.title,
    slug,
    content: input.content,
    excerpt: input.excerpt,
    featuredImageUrl: input.featuredImageUrl,
    authorId: input.authorId,
    published: input.published || false,
    publishedAt: input.publishedAt,
  });

  const postId = (result as any)[0].insertId;

  // Add categories
  if (input.categoryIds && input.categoryIds.length > 0) {
    await db.insert(blogPostCategories).values(
      input.categoryIds.map((categoryId: number) => ({
        postId,
        categoryId,
      }))
    );
  }

  // Add tags
  if (input.tagIds && input.tagIds.length > 0) {
    await db.insert(blogPostTags).values(
      input.tagIds.map((tagId: number) => ({
        postId,
        tagId,
      }))
    );
  }

  return getBlogPostById(postId);
}

export async function updateBlogPost(
  postId: number,
  input: Partial<{
    title: string;
    content: string;
    excerpt: string;
    featuredImageUrl: string;
    categoryIds: number[];
    tagIds: number[];
    published: boolean;
    publishedAt: Date;
  }>
): Promise<BlogPost> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: Record<string, unknown> = {};
  if (input.title) {
    updateData.title = input.title;
    updateData.slug = slugify(input.title);
  }
  if (input.content) updateData.content = input.content;
  if (input.excerpt !== undefined) updateData.excerpt = input.excerpt;
  if (input.featuredImageUrl !== undefined) updateData.featuredImageUrl = input.featuredImageUrl;
  if (input.published !== undefined) updateData.published = input.published;
  if (input.publishedAt !== undefined) updateData.publishedAt = input.publishedAt;

  if (Object.keys(updateData).length > 0) {
    await db.update(blogPosts).set(updateData).where(eq(blogPosts.id, postId));
  }

  // Update categories
  if (input.categoryIds) {
    await db.delete(blogPostCategories).where(eq(blogPostCategories.postId, postId));
    if (input.categoryIds.length > 0) {
      await db.insert(blogPostCategories).values(
        input.categoryIds.map((categoryId: number) => ({
          postId,
          categoryId,
        }))
      );
    }
  }

  // Update tags
  if (input.tagIds) {
    await db.delete(blogPostTags).where(eq(blogPostTags.postId, postId));
    if (input.tagIds.length > 0) {
      await db.insert(blogPostTags).values(
        input.tagIds.map((tagId: number) => ({
          postId,
          tagId,
        }))
      );
    }
  }

  return getBlogPostById(postId);
}

export async function getBlogPostById(postId: number): Promise<BlogPost> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(blogPosts).where(eq(blogPosts.id, postId)).limit(1);
  const post = result[0];

  if (!post) throw new Error("Blog post not found");
  return post;
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug)).limit(1);
  return result[0] || null;
}

export async function deleteBlogPost(postId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(blogPostCategories).where(eq(blogPostCategories.postId, postId));
  await db.delete(blogPostTags).where(eq(blogPostTags.postId, postId));
  await db.delete(blogPosts).where(eq(blogPosts.id, postId));
}

export async function listPublishedBlogPosts(options?: {
  limit?: number;
  offset?: number;
  categoryId?: number;
  search?: string;
}): Promise<{ posts: BlogPost[]; total: number }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const limit = options?.limit || 10;
  const offset = options?.offset || 0;

  let whereCondition: any = eq(blogPosts.published, true);

  if (options?.search) {
    whereCondition = and(
      eq(blogPosts.published, true),
      like(blogPosts.title, `%${options.search}%`)
    );
  }

  const posts = await db.select().from(blogPosts)
    .where(whereCondition)
    .orderBy(desc(blogPosts.publishedAt))
    .limit(limit)
    .offset(offset);

  // Get total count
  const countResult = await db.select().from(blogPosts).where(eq(blogPosts.published, true));
  const total = countResult.length;

  return { posts, total };
}

// ─── Blog Categories ──────────────────────────────────────────────────────────

export async function createBlogCategory(input: {
  name: string;
  description?: string;
}): Promise<BlogCategory> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const slug = slugify(input.name);

  const result = await db.insert(blogCategories).values({
    name: input.name,
    slug,
    description: input.description,
  });

  const categoryId = (result as any)[0].insertId;
  return getBlogCategoryById(categoryId);
}

export async function getBlogCategoryById(categoryId: number): Promise<BlogCategory> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(blogCategories).where(eq(blogCategories.id, categoryId)).limit(1);
  const category = result[0];

  if (!category) throw new Error("Blog category not found");
  return category;
}

export async function listBlogCategories(): Promise<BlogCategory[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(blogCategories);
}

// ─── Blog Tags ────────────────────────────────────────────────────────────────

export async function createBlogTag(input: {
  name: string;
}): Promise<BlogTag> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const slug = slugify(input.name);

  const result = await db.insert(blogTags).values({
    name: input.name,
    slug,
  });

  const tagId = (result as any)[0].insertId;
  return getBlogTagById(tagId);
}

export async function getBlogTagById(tagId: number): Promise<BlogTag> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(blogTags).where(eq(blogTags.id, tagId)).limit(1);
  const tag = result[0];

  if (!tag) throw new Error("Blog tag not found");
  return tag;
}

export async function listBlogTags(): Promise<BlogTag[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(blogTags);
}

// ─── Related Posts ────────────────────────────────────────────────────────────

export async function getRelatedBlogPosts(postId: number, limit: number = 3): Promise<BlogPost[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get categories of the current post
  const postCategories = await db.select().from(blogPostCategories).where(eq(blogPostCategories.postId, postId));

  if (postCategories.length === 0) return [];

  const categoryIds = postCategories.map((pc: BlogPostCategory) => pc.categoryId);

  // Find other posts in the same categories
  const relatedPostIds = await db.select().from(blogPostCategories).where(inArray(blogPostCategories.categoryId, categoryIds));

  const otherPostIds = relatedPostIds
    .map((pc: BlogPostCategory) => pc.postId)
    .filter(id => id !== postId)
    .slice(0, limit);

  if (otherPostIds.length === 0) return [];

  return db.select().from(blogPosts)
    .where(inArray(blogPosts.id, otherPostIds))
    .orderBy(desc(blogPosts.publishedAt));
}

// ─── Get Post with Categories and Tags ────────────────────────────────────────

export async function getBlogPostWithRelations(postId: number): Promise<{
  post: BlogPost;
  categories: BlogCategory[];
  tags: BlogTag[];
} | null> {
  const db = await getDb();
  if (!db) return null;

  const postResult = await db.select().from(blogPosts).where(eq(blogPosts.id, postId)).limit(1);
  const post = postResult[0];

  if (!post) return null;

  const postCats = await db.select().from(blogPostCategories).where(eq(blogPostCategories.postId, postId));
  const postTgs = await db.select().from(blogPostTags).where(eq(blogPostTags.postId, postId));

  const categories = await Promise.all(
    postCats.map((pc: BlogPostCategory) => getBlogCategoryById(pc.categoryId))
  );

  const tags = await Promise.all(
    postTgs.map((pt: BlogPostTag) => getBlogTagById(pt.tagId))
  );

  return { post, categories, tags };
}
