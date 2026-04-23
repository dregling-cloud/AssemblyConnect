# Featured Image Upload Feature - Setup Instructions

## Overview
This feature allows performers to upload featured images for each show, which display in the carousel and show detail pages.

## What's Implemented

### Backend
- `uploadFeaturedImage` endpoint: Allows performers to set a featured image for their shows
- `createShow` and `updateShow` endpoints: Now accept `featuredImageUrl` parameter
- Database schema updated with `featuredImageUrl` field (text column)

### Frontend
- ShowCarousel component displays featured images with hover zoom effect
- Featured images appear above show titles in carousel cards
- Fallback gradient background when no image is available
- CategoryPage passes featured image data to carousel

## Database Migration

The migration file is ready at: `drizzle/0005_minor_leper_queen.sql`

**SQL Command:**
```sql
ALTER TABLE `shows` ADD `featuredImageUrl` text;
```

### How to Apply

**Option 1: Using Manus Management UI**
1. Go to Database panel in Management UI
2. Run the SQL command directly

**Option 2: Using Command Line**
```bash
mysql -h <host> -u <user> -p <database> < drizzle/0005_minor_leper_queen.sql
```

**Option 3: Using Node.js Script**
```bash
node -e "
const mysql = require('mysql2/promise');
(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DATABASE_URL.split('@')[1].split('/')[0],
    user: process.env.DATABASE_URL.split('//')[1].split(':')[0],
    password: process.env.DATABASE_URL.split(':')[1].split('@')[0],
    database: process.env.DATABASE_URL.split('/').pop(),
  });
  await conn.execute('ALTER TABLE \`shows\` ADD COLUMN IF NOT EXISTS \`featuredImageUrl\` text');
  console.log('✓ Migration applied');
  await conn.end();
})();
"
```

## Usage

### For Performers
1. When creating or editing a show, include the `featuredImageUrl` field
2. Upload image to S3 using `manus-upload-file --webdev` to get CDN URL
3. Pass the CDN URL to the API

### API Examples

**Create Show with Featured Image:**
```typescript
const response = await trpc.show.createShow.mutate({
  title: "Math Magic Show",
  description: "Interactive math performance",
  categoryId: 1,
  featuredImageUrl: "https://cdn.../math-show.jpg",
  // ... other fields
});
```

**Update Show Featured Image:**
```typescript
const response = await trpc.show.uploadFeaturedImage.mutate({
  showId: 123,
  imageUrl: "https://cdn.../new-image.jpg",
});
```

**Update Show with Featured Image:**
```typescript
const response = await trpc.show.updateShow.mutate({
  id: 123,
  featuredImageUrl: "https://cdn.../updated-image.jpg",
});
```

## Frontend Display

The featured image automatically displays in:
- **Carousel**: Shows above title with hover zoom effect
- **Show Detail Pages**: Can be added to show detail component
- **Search Results**: Can be added to show cards

## Troubleshooting

### "Unknown column 'featuredImageUrl' in 'field list'"
- The database migration hasn't been applied yet
- Run the SQL command from the migration file
- Restart the dev server after applying migration

### Images not displaying
- Verify the image URL is publicly accessible
- Check that the URL is a valid CDN URL from `manus-upload-file`
- Ensure the image format is supported (jpg, png, webp)

## Next Steps

1. Apply the database migration
2. Restart the dev server
3. Test uploading a featured image for a show
4. Verify it displays in the carousel
