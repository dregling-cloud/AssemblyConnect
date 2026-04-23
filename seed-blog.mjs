import mysql from 'mysql2/promise';
import { config } from 'dotenv';

config();

// Parse DATABASE_URL
const dbUrl = new URL(process.env.DATABASE_URL || 'mysql://root@localhost/assembly_leads');

const pool = mysql.createPool({
  host: dbUrl.hostname,
  user: dbUrl.username,
  password: dbUrl.password,
  database: dbUrl.pathname.slice(1),
  ssl: { rejectUnauthorized: false },
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function seedBlog() {
  const conn = await pool.getConnection();
  
  try {
    console.log('🌱 Seeding blog data...');

    // Create blog categories
    const categories = [
      { name: 'Tips & Tricks', slug: 'tips-tricks', description: 'Helpful tips for planning assembly shows' },
      { name: 'School Events', slug: 'school-events', description: 'Ideas and planning guides for school events' },
      { name: 'Performer Spotlight', slug: 'performer-spotlight', description: 'Featuring amazing performers' },
    ];

    for (const cat of categories) {
      await conn.execute(
        'INSERT INTO blog_categories (name, slug, description) VALUES (?, ?, ?)',
        [cat.name, cat.slug, cat.description]
      );
    }
    console.log('✓ Created 3 blog categories');

    // Create blog tags
    const tags = [
      { name: 'Education', slug: 'education' },
      { name: 'Entertainment', slug: 'entertainment' },
      { name: 'Planning', slug: 'planning' },
      { name: 'STEM', slug: 'stem' },
      { name: 'Engagement', slug: 'engagement' },
    ];

    for (const tag of tags) {
      await conn.execute(
        'INSERT INTO blog_tags (name, slug) VALUES (?, ?)',
        [tag.name, tag.slug]
      );
    }
    console.log('✓ Created 5 blog tags');

    // Create sample blog posts
    const posts = [
      {
        title: 'How to Plan the Perfect Assembly Show for Your School',
        slug: 'how-to-plan-perfect-assembly-show',
        excerpt: 'Learn the key steps to selecting and organizing an assembly show that will engage your students.',
        content: `# How to Plan the Perfect Assembly Show for Your School

Planning an assembly show can be exciting but overwhelming. Here are the key steps to ensure success:

## 1. Define Your Goals

Start by asking: What do you want students to learn or experience? Are you looking for:
- Educational content (STEM, literacy, history)
- Character education (anti-bullying, leadership)
- Pure entertainment to boost school spirit

## 2. Know Your Audience

Consider:
- Grade levels attending
- Student interests and demographics
- Time of year (some shows work better at specific times)
- Budget constraints

## 3. Browse and Compare

Use AssemblyConnect to:
- Filter by category and grade level
- Read reviews from other schools
- Watch performer videos
- Check availability and pricing

## 4. Make Your Request

Submit a free inquiry with:
- Your school name and contact info
- Preferred dates and times
- Special requirements or requests
- Any questions about the show

## 5. Communicate and Confirm

Once the performer responds:
- Discuss logistics (setup time, equipment needs)
- Confirm final date and time
- Clarify any technical requirements
- Plan for student preparation if needed

## Tips for Success

- **Book early**: Popular performers fill up quickly
- **Prepare students**: Brief them on what to expect
- **Test equipment**: Ensure proper audio/visual setup
- **Have a backup plan**: Know what to do if technical issues arise
- **Gather feedback**: Ask students what they thought afterward

With these steps, your assembly show will be a memorable experience for your students!`,
        categoryId: 1,
        tagIds: [1, 3],
        authorId: 1,
        published: true,
        publishedAt: new Date('2026-04-10'),
      },
      {
        title: 'Top 5 STEM Assembly Shows That Inspire Young Scientists',
        slug: 'top-5-stem-assembly-shows',
        excerpt: 'Discover the best STEM-focused assembly shows that make science fun and engaging for students.',
        content: `# Top 5 STEM Assembly Shows That Inspire Young Scientists

STEM education is crucial, but making it engaging can be challenging. Assembly shows are a fantastic way to spark curiosity and enthusiasm for science, technology, engineering, and math.

## Why STEM Assembly Shows Matter

Research shows that interactive, hands-on learning experiences significantly improve student engagement and retention. Assembly shows provide:
- Live demonstrations that capture attention
- Real-world applications of scientific concepts
- Inspiration to pursue STEM careers
- A break from traditional classroom learning

## Finding the Right STEM Show

When browsing AssemblyConnect, look for shows that:
- Include interactive elements
- Match your curriculum
- Engage multiple grade levels
- Have positive reviews from similar schools

## Popular STEM Topics

### Physics & Engineering
Shows exploring motion, simple machines, and engineering challenges

### Chemistry
Interactive demonstrations of chemical reactions and experiments

### Biology & Environmental Science
Hands-on exploration of living systems and ecology

### Technology & Coding
Introduction to programming and digital innovation

### Space & Astronomy
Inspiring shows about the universe and space exploration

## Making the Most of Your STEM Show

- **Pre-show**: Prepare students with relevant vocabulary
- **During**: Encourage questions and participation
- **Post-show**: Follow up with classroom activities
- **Connect**: Link the show to your curriculum

Browse our STEM category on AssemblyConnect to find the perfect show for your school!`,
        categoryId: 1,
        tagIds: [2, 4],
        authorId: 1,
        published: true,
        publishedAt: new Date('2026-04-05'),
      },
      {
        title: 'Building School Spirit: Assembly Shows That Unite Your Community',
        slug: 'building-school-spirit-assembly-shows',
        excerpt: 'Learn how assembly shows can strengthen school community and create lasting memories.',
        content: `# Building School Spirit: Assembly Shows That Unite Your Community

School spirit is the glue that holds a school community together. Assembly shows are one of the most effective ways to build excitement, create shared experiences, and strengthen connections among students, staff, and families.

## The Power of Shared Experiences

When students gather for an assembly show, something magical happens:
- They're all experiencing the same thing at the same time
- Laughter and excitement are shared collectively
- Memories are created that students talk about for years
- A sense of belonging is reinforced

## Types of Shows That Build Spirit

### Comedy & Entertainment
Laughter is the best medicine for building community bonds

### Motivational & Inspirational
Shows that inspire students to be their best selves

### Interactive & Participatory
Shows where students are part of the action

### Cultural & Diversity
Shows that celebrate different cultures and perspectives

## Planning for Maximum Impact

1. **Choose strategically**: Select shows that align with school values
2. **Promote anticipation**: Build excitement before the show
3. **Involve students**: Let them help with setup or promotion
4. **Capture moments**: Take photos and videos to share
5. **Follow up**: Discuss the show in classes afterward

## Beyond the Show

The impact of an assembly show extends beyond the event itself:
- Students feel valued and cared for
- Teachers have a common reference point
- Families hear about the excitement at home
- School culture is strengthened

## Getting Started

Visit AssemblyConnect and browse shows in the Entertainment and Character Education categories. Read reviews from other schools to find performers who excel at building community spirit.

Your school's next unforgettable moment is just a few clicks away!`,
        categoryId: 2,
        tagIds: [2, 5],
        authorId: 1,
        published: true,
        publishedAt: new Date('2026-03-28'),
      },
    ];

    for (const post of posts) {
      const { categoryId, tagIds, ...postData } = post;
      
      // Insert blog post
      const [result] = await conn.execute(
        'INSERT INTO blog_posts (title, slug, content, excerpt, authorId, published, publishedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [postData.title, postData.slug, postData.content, postData.excerpt, postData.authorId, postData.published, postData.publishedAt]
      );
      
      const postId = result.insertId;

      // Add category
      await conn.execute(
        'INSERT INTO blog_post_categories (postId, categoryId) VALUES (?, ?)',
        [postId, categoryId]
      );

      // Add tags
      for (const tagId of tagIds) {
        await conn.execute(
          'INSERT INTO blog_post_tags (postId, tagId) VALUES (?, ?)',
          [postId, tagId]
        );
      }
    }
    console.log('✓ Created 3 sample blog posts');

    console.log('✅ Blog seeding complete!');
  } catch (error) {
    console.error('❌ Error seeding blog:', error);
  } finally {
    await conn.release();
    await pool.end();
  }
}

seedBlog();
