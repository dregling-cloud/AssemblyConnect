import { drizzle } from 'drizzle-orm/mysql2';
import { sql } from 'drizzle-orm';
import mysql from 'mysql2/promise';

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error('DATABASE_URL not set');
  process.exit(1);
}

console.log('Connecting to database...');

try {
  const poolConnection = await mysql.createPool(dbUrl);
  const db = drizzle(poolConnection);
  
  console.log('✓ Connected to database');
  
  // Execute raw SQL to add column
  console.log('Adding displayOrder column...');
  try {
    await db.execute(sql`ALTER TABLE categories ADD COLUMN displayOrder int DEFAULT 0 NOT NULL`);
    console.log('✓ Added displayOrder column');
  } catch (e) {
    if (e.message.includes('Duplicate column')) {
      console.log('✓ displayOrder column already exists');
    } else {
      throw e;
    }
  }
  
  // Update category display order
  console.log('Updating category display order...');
  const updates = [
    ['stem', 1, 'STEM'],
    ['character-education', 2, 'Character Education'],
    ['reading-literacy', 3, 'Reading/Literacy'],
    ['anti-bullying', 4, 'Anti-Bullying'],
    ['comedy-magic', 5, 'Comedy/Magic'],
    ['history', 6, 'History'],
    ['game-shows', 7, 'Game Shows'],
    ['space', 8, 'Space'],
    ['holidays', 9, 'Holidays'],
  ];
  
  for (const [slug, order, name] of updates) {
    await db.execute(sql`UPDATE categories SET displayOrder = ${order} WHERE slug = ${slug}`);
    console.log(`  ✓ ${name} (order: ${order})`);
  }
  
  console.log('✓ Category display order updated');
  console.log('✓ Migration completed successfully');
  
  await poolConnection.end();
} catch (error) {
  console.error('✗ Migration failed:', error.message);
  process.exit(1);
}
