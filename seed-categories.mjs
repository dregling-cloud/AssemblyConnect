import { drizzle } from "drizzle-orm/mysql2";
import { sql } from "drizzle-orm";
import dotenv from "dotenv";
dotenv.config();

const db = drizzle(process.env.DATABASE_URL);

const categories = [
  { name: "STEM", slug: "stem", description: "Science, Technology, Engineering, and Math programs" },
  { name: "Anti-Bullying", slug: "anti-bullying", description: "Anti-bullying awareness and prevention programs" },
  { name: "Character Education", slug: "character-education", description: "Character building and social-emotional learning" },
  { name: "Comedy / Magic", slug: "comedy-magic", description: "Comedy and magic entertainment shows" },
  { name: "History", slug: "history", description: "Historical education and reenactment programs" },
  { name: "Music", slug: "music", description: "Musical performances and education" },
  { name: "Fitness / Health", slug: "fitness-health", description: "Physical fitness and health awareness programs" },
  { name: "Reading / Literacy", slug: "reading-literacy", description: "Reading motivation and literacy programs" },
  { name: "Cultural Diversity", slug: "cultural-diversity", description: "Cultural awareness and diversity programs" },
  { name: "Environmental", slug: "environmental", description: "Environmental science and conservation programs" },
];

const settingsData = [
  { key: "exclusive_price_cents", value: "1000" },
  { key: "open_price_cents", value: "500" },
  { key: "exclusive_window_hours", value: "72" },
];

async function seed() {
  try {
    for (const cat of categories) {
      await db.execute(sql`INSERT IGNORE INTO categories (name, slug, description) VALUES (${cat.name}, ${cat.slug}, ${cat.description})`);
    }
    console.log("Categories seeded.");

    for (const s of settingsData) {
      await db.execute(sql`INSERT IGNORE INTO settings (settingKey, value) VALUES (${s.key}, ${s.value})`);
    }
    console.log("Settings seeded.");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

seed();
