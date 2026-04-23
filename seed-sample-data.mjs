import "dotenv/config";
import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

async function seed() {
  const conn = await mysql.createConnection(DATABASE_URL);

  try {
    // 1. Find the owner user (admin) to link the performer profile to
    const [users] = await conn.execute("SELECT id, openId, name, email FROM users WHERE role = 'admin' LIMIT 1");
    if (users.length === 0) {
      console.error("No admin user found. Please log in first.");
      process.exit(1);
    }
    const ownerUser = users[0];
    console.log(`Found admin user: ${ownerUser.name} (id: ${ownerUser.id})`);

    // 2. Check if performer profile already exists for this user
    const [existingProfiles] = await conn.execute(
      "SELECT id FROM performer_profiles WHERE userId = ?",
      [ownerUser.id]
    );

    let performerId;
    if (existingProfiles.length > 0) {
      performerId = existingProfiles[0].id;
      console.log(`Performer profile already exists (id: ${performerId}), updating...`);
      await conn.execute(
        `UPDATE performer_profiles SET 
          businessName = 'Amazing Assembly Shows',
          contactName = ?,
          contactEmail = ?,
          contactPhone = '(555) 123-4567',
          bio = 'With over 15 years of experience performing at schools nationwide, Amazing Assembly Shows delivers engaging, educational, and unforgettable assembly programs. Our shows combine entertainment with curriculum-aligned content that teachers love and students remember.',
          website = 'https://amazingassemblyshows.com',
          status = 'approved'
        WHERE id = ?`,
        [ownerUser.name || "Demo Performer", ownerUser.email || "demo@example.com", performerId]
      );
    } else {
      const [result] = await conn.execute(
        `INSERT INTO performer_profiles (userId, businessName, contactName, contactEmail, contactPhone, bio, website, status)
         VALUES (?, 'Amazing Assembly Shows', ?, ?, '(555) 123-4567',
           'With over 15 years of experience performing at schools nationwide, Amazing Assembly Shows delivers engaging, educational, and unforgettable assembly programs. Our shows combine entertainment with curriculum-aligned content that teachers love and students remember.',
           'https://amazingassemblyshows.com', 'approved')`,
        [ownerUser.id, ownerUser.name || "Demo Performer", ownerUser.email || "demo@example.com"]
      );
      performerId = result.insertId;
      console.log(`Created performer profile (id: ${performerId})`);
    }

    // 3. Get category IDs
    const [cats] = await conn.execute("SELECT id, slug, name FROM categories");
    const catMap = {};
    for (const c of cats) {
      catMap[c.slug] = c.id;
    }
    console.log("Categories:", Object.keys(catMap).join(", "));

    // 4. Define sample shows
    const sampleShows = [
      {
        title: "The Science of WOW!",
        slug: "the-science-of-wow-demo1",
        description: `Get ready for an explosive journey through the world of science! "The Science of WOW!" is an interactive STEM assembly that brings textbook concepts to life through jaw-dropping demonstrations and hands-on experiments.\n\nStudents will witness chemical reactions that create colorful eruptions, explore the physics of sound and light, and discover how engineering principles are used in everyday life. Every demonstration is tied directly to Next Generation Science Standards (NGSS), making this show both thrilling and educational.\n\n**What students will learn:**\n- Chemical reactions and states of matter\n- Newton's laws of motion in action\n- The engineering design process\n- How scientists solve real-world problems\n\nThis show has been performed at over 500 schools and consistently receives rave reviews from teachers and administrators.`,
        categorySlug: "stem",
        gradeLevel: "k-5",
        states: ["Texas", "Oklahoma", "Louisiana", "Arkansas", "New Mexico"],
        travelRadius: 500,
        setupRequirements: "Gymnasium or cafeteria with electrical outlet. Minimum 20x15 ft performance area. Access to water source preferred but not required. Setup time: 45 minutes.",
        duration: "45 minutes",
        youtubeVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      },
      {
        title: "Stand Up, Speak Out: Anti-Bullying Assembly",
        slug: "stand-up-speak-out-demo2",
        description: `"Stand Up, Speak Out" is a powerful anti-bullying assembly program that empowers students to become upstanders rather than bystanders. Through storytelling, interactive scenarios, and age-appropriate discussions, students learn practical strategies for dealing with bullying.\n\nThis program addresses cyberbullying, social exclusion, verbal harassment, and physical bullying. Students participate in role-playing exercises that build empathy and conflict resolution skills.\n\n**Program highlights:**\n- Real-life scenarios students can relate to\n- The "3 Steps to Standing Up" framework\n- Digital citizenship and online safety\n- Building a positive school culture\n- Teacher follow-up guide included\n\nAligned with SEL (Social-Emotional Learning) standards and recommended by school counselors nationwide.`,
        categorySlug: "anti-bullying",
        gradeLevel: "all",
        states: ["Texas", "Oklahoma", "Louisiana", "Arkansas", "Kansas", "Missouri", "Tennessee"],
        travelRadius: 750,
        setupRequirements: "Gymnasium, auditorium, or large cafeteria. Sound system with wireless microphone preferred. Minimum audience of 50 students recommended for best engagement.",
        duration: "50 minutes",
        youtubeVideoUrl: "",
      },
      {
        title: "Character Counts! The Hero Inside You",
        slug: "character-counts-hero-inside-demo3",
        description: `Every student has a hero inside them waiting to be discovered! "Character Counts!" is an uplifting character education assembly that teaches the six pillars of character through magic, comedy, and audience participation.\n\nStudents learn about Trustworthiness, Respect, Responsibility, Fairness, Caring, and Citizenship through memorable demonstrations that stick with them long after the show ends.\n\n**Key takeaways:**\n- Understanding the six pillars of character\n- Making good choices under pressure\n- The ripple effect of kindness\n- Goal setting and personal responsibility\n- Being a positive leader in your school\n\nIncludes a comprehensive teacher resource packet with classroom activities for reinforcement.`,
        categorySlug: "character-education",
        gradeLevel: "k-5",
        states: ["Texas", "California", "Florida", "New York", "Illinois", "Ohio", "Pennsylvania"],
        travelRadius: 1000,
        setupRequirements: "Any large gathering space. Electrical outlet required. Table for props (provided). Setup time: 30 minutes.",
        duration: "40 minutes",
        youtubeVideoUrl: "",
      },
      {
        title: "The Magic of Reading",
        slug: "the-magic-of-reading-demo4",
        description: `Spark a lifelong love of reading with "The Magic of Reading" — a high-energy comedy and magic show that makes literacy exciting! Professional magician and educator combines stunning illusions with powerful messages about the importance of reading.\n\nEvery magic trick is themed around books, stories, and the power of imagination. Students see firsthand how reading opens doors to incredible adventures and possibilities.\n\n**Show features:**\n- Comedy magic tied to popular children's books\n- Audience volunteers become part of the story\n- Reading challenge with school-wide tracking\n- Perfect for Read Across America week\n- Customizable to your school's reading program\n\nA favorite during Literacy Week and Book Fair events!`,
        categorySlug: "comedy-magic",
        gradeLevel: "k-5",
        states: ["Texas", "Oklahoma", "Arkansas", "Louisiana", "Mississippi", "Alabama", "Georgia"],
        travelRadius: 600,
        setupRequirements: "Gymnasium or auditorium. Electrical outlet and table required. Dim lighting preferred but not required. Setup time: 40 minutes.",
        duration: "45 minutes",
        youtubeVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      },
      {
        title: "History Comes Alive: American Revolution",
        slug: "history-comes-alive-revolution-demo5",
        description: `Travel back in time to the birth of a nation! "History Comes Alive" is an immersive historical assembly where a costumed performer brings the American Revolution to life through first-person storytelling, authentic props, and interactive Q&A.\n\nStudents meet key historical figures and experience pivotal moments of the Revolution as if they were there. This program makes history tangible and exciting for students who might otherwise find it dry.\n\n**Curriculum connections:**\n- Causes of the American Revolution\n- Key figures: Washington, Franklin, Adams, Jefferson\n- The Declaration of Independence\n- Life during the Revolutionary era\n- Primary source analysis skills\n\nAligned with state social studies standards. Available for other historical periods upon request.`,
        categorySlug: "history",
        gradeLevel: "middle",
        states: ["Texas", "Virginia", "Massachusetts", "Pennsylvania", "New York", "Maryland", "Georgia", "North Carolina"],
        travelRadius: 800,
        setupRequirements: "Auditorium or gymnasium. Microphone and sound system required for audiences over 100. Dressing area for costume changes. Setup time: 30 minutes.",
        duration: "55 minutes",
        youtubeVideoUrl: "",
      },
    ];

    // 5. Insert shows (skip if slug already exists)
    for (const show of sampleShows) {
      const [existing] = await conn.execute("SELECT id FROM shows WHERE slug = ?", [show.slug]);
      if (existing.length > 0) {
        console.log(`Show "${show.title}" already exists, skipping.`);
        continue;
      }

      const categoryId = catMap[show.categorySlug];
      if (!categoryId) {
        console.error(`Category "${show.categorySlug}" not found, skipping "${show.title}"`);
        continue;
      }

      await conn.execute(
        `INSERT INTO shows (performerId, title, slug, description, categoryId, gradeLevel, states, travelRadius, setupRequirements, duration, youtubeVideoUrl, photoUrls, isActive)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', true)`,
        [
          performerId,
          show.title,
          show.slug,
          show.description,
          categoryId,
          show.gradeLevel,
          JSON.stringify(show.states),
          show.travelRadius,
          show.setupRequirements,
          show.duration,
          show.youtubeVideoUrl || null,
        ]
      );
      console.log(`Created show: "${show.title}" (category: ${show.categorySlug}, grade: ${show.gradeLevel})`);
    }

    console.log("\nSample data seeding complete!");
    console.log("You can now:");
    console.log("  - Browse shows at /search");
    console.log("  - View show details by clicking on a show");
    console.log("  - Submit a lead request via the 'Request Info' form on any show page");
    console.log("  - View incoming leads in the Performer Dashboard at /dashboard");

  } catch (err) {
    console.error("Seeding error:", err);
    process.exit(1);
  } finally {
    await conn.end();
  }
}

seed();
