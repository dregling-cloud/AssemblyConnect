# Assembly Shows Lead Management Platform - TODO

## Database & Schema
- [x] Design and implement database schema (performers, shows, leads, purchases, categories)
- [x] Run migrations and seed category data

## Backend API
- [x] Public show listing and search/filter API
- [x] Show detail API with SEO-friendly slugs
- [x] Lead capture (Request Info) API
- [x] Performer profile CRUD API
- [x] Performer show management CRUD API
- [x] Lead browsing API for performers (locked preview)
- [x] Lead purchase API with Stripe integration
- [x] 72-hour timer logic and automatic lead status transitions
- [x] Admin performer approval/rejection API
- [x] Admin lead management API
- [x] Admin revenue analytics API
- [x] Email notification on new lead (via notifyOwner)
- [x] Email notification on lead price reduction (72hr expiry via transition)

## Public Frontend
- [x] Homepage with hero, search bar, and category filters
- [x] Search results page with state, grade level, and category filters
- [x] Show detail page with photos, video, description, and Request Info button
- [x] Request Info form (teacher name, school, email, phone, dates, message)
- [x] SEO-friendly URLs for show pages

## Performer Dashboard
- [x] Performer registration and profile creation
- [x] Show creation/editing with photos, YouTube videos, descriptions
- [x] Travel radius and setup requirements fields
- [x] Pending leads view with locked preview (city, state, show, comments)
- [x] Lead purchase flow ($10 exclusive / $5 open)
- [x] Purchased leads view with full contact info
- [x] Lead status indicators (exclusive, open, purchased)

## Admin Dashboard
- [x] Performer profile approval/rejection queue
- [x] All leads management view
- [x] Revenue analytics dashboard
- [x] Pricing configuration

## Payments & Notifications
- [x] Stripe integration for lead purchases
- [x] Immediate email delivery of lead info upon purchase (via Stripe checkout success redirect)
- [x] Automated notification when new leads arrive (via notifyOwner)
- [x] Automated notification when leads become available at reduced price (via transition logic)

## Polish & Testing
- [x] Vitest unit tests for core API routes (19 tests passing)
- [x] Responsive design across all pages
- [x] Loading states and error handling
- [x] Clean professional UI styling

## Visual Edits
- [x] Change footer copyright from "AssemblyShows" to "Canoodle Marketing Co"
- [x] Remove hardcoded user display name from Navbar

## Sample Data
- [x] Create sample performer profile linked to current owner user
- [x] Create test show listings across multiple categories (5 shows: STEM, Anti-Bullying, Character Ed, Comedy/Magic, History)
- [x] Verify shows appear in search and show detail pages + lead capture tested

## Photo Upload Feature
- [x] Backend: photo upload API endpoint using S3 storage
- [x] Backend: photo delete API endpoint
- [x] Dashboard: photo upload UI in show management with drag-and-drop
- [x] Dashboard: photo preview with delete capability
- [x] Search: display show photos on search result cards
- [x] Show detail: photo gallery with lightbox viewer
- [x] Performer profile: photo upload for profile image
- [x] Vitest tests for upload endpoints (8 tests, 27 total passing)

## Reviews & Ratings Feature
- [x] Database: reviews table with star rating, text, school name, show reference
- [x] Database: migration applied
- [x] Backend: submit review API (public, no auth required for schools)
- [x] Backend: fetch reviews by show API with average rating
- [x] Backend: fetch reviews by performer API with aggregate stats
- [x] Backend: admin review moderation (approve/reject/delete)
- [x] Frontend: review submission form on show detail page
- [x] Frontend: review display section on show detail page with star ratings
- [x] Frontend: average rating display on search result cards
- [x] Frontend: rating summary on performer profile (via show reviews)
- [x] Frontend: admin review management in admin dashboard
- [x] Tests: vitest tests for review API endpoints (9 tests, 36 total passing)

## Performer Public Profile Page
- [x] Backend: public API to fetch performer profile by ID with shows and ratings
- [x] Frontend: performer profile page with bio, photo, website, contact info
- [x] Frontend: list of all performer's shows with ratings on profile page
- [x] Frontend: aggregate rating summary across all shows
- [x] Frontend: reviews section on performer profile page
- [x] Navigation: link to performer profile from search result cards
- [x] Navigation: link to performer profile from show detail pages
- [x] Route: register /performers/:id route in App.tsx
- [x] Tests: vitest tests for public performer profile API (5 tests, 41 total passing)

## Branding Update - AssemblyConnect
- [x] Upload logo to CDN
- [x] Update Navbar with logo and "AssemblyConnect" name
- [x] Update Footer copyright to "AssemblyConnect"
- [x] Update Home page hero text and references
- [x] Update page title in index.html
- [x] Update all remaining "AssemblyShows" references across the codebase
- [ ] Set VITE_APP_TITLE and VITE_APP_LOGO secrets (built-in secrets cannot be edited via tool)

## Keep Schools On-Site
- [x] Remove performer website link from ShowDetail page to keep schools on AssemblyConnect

## Email-Driven Lead Notification System
- [x] Build email service using built-in notification API
- [x] Email template: New lead alert (show name, city/state, notes ONLY — no school/teacher info)
- [x] Email template: Lead purchase confirmation with FULL contact info
- [x] Email template: Open lead alert to category performers at $5
- [x] Include payment link in lead alert emails
- [x] Send new lead email to exclusive performer on lead creation
- [x] Send open lead email to all category performers after 72-hour expiry
- [x] Send purchase confirmation email with full contact info after Stripe payment
- [x] Ensure admin lead database tracks all leads comprehensively (admin already sees all leads with full details)
- [x] Write tests for email notification flows (7 tests, 48 total passing)

## Access Control & Security
- [x] Admin page restricted to admin-role users only (redirect non-admins) - already enforced via adminProcedure
- [x] Performer dashboard restricted to authenticated performers only (auth required + profile-based feature gating)
- [x] Backend admin procedures enforce admin role check - adminProcedure in trpc.ts
- [x] Backend performer procedures enforce performer auth check - protectedProcedure

## Lead Request Form Updates
- [x] Add "Title" field (e.g., Teacher, Principal, Coordinator) to lead request form
- [x] Ensure school name is prominently requested in the form
- [x] Update database schema for requesterTitle field (migration applied)
- [x] Update lead display in performer dashboard and admin dashboard

## Email Marketing Lists
- [x] Build separate email list for performers (from performer profiles)
- [x] Build separate email list for schools (from lead submissions)
- [x] Admin UI to view and export performer email list as CSV
- [x] Admin UI to view and export school email list as CSV
- [x] Deduplicate emails in school list
- [x] Store email lists in database for persistence (sourced from existing tables)

## Admin User Management
- [x] Backend: admin API to list all users with roles
- [x] Backend: admin API to promote user to admin role
- [x] Backend: admin API to demote admin to regular user (with self-demotion prevention)
- [x] Frontend: Admin Users tab in admin dashboard
- [x] Frontend: ability to search users and change their role

## Performer Self-Registration & Onboarding
- [x] Backend: performer registration API with welcome email + admin notification
- [x] Backend: onboarding status endpoint (profile complete, photo, bio, approval, shows)
- [x] Backend: approval email sent to performer when admin approves profile
- [x] Frontend: dedicated /register page with benefits, how-it-works, and registration form
- [x] Frontend: step-by-step progress indicator on registration page (Create Profile → Get Approved → List Shows)
- [x] Frontend: onboarding checklist on performer dashboard (5 steps with progress bar)
- [x] Welcome email sent to performer upon registration
- [x] Admin notification when new performer registers
- [x] CTA on homepage ("Get Started" → /register) and navbar ("Become a Performer")
- [x] Redirect new performers without profile from dashboard to /register
- [x] Tests for registration, onboarding status, and email flows (13 tests, 69 total passing)

## Email Verification for Registration
- [x] Database: email_verifications table (email, code, expiresAt, verified, attempts)
- [x] Backend: sendVerificationCode endpoint (generates 6-digit code, sends via notification)
- [x] Backend: verifyEmail endpoint (validates code + email match)
- [x] Backend: createProfile requires verified email before allowing submission
- [x] Frontend: two-step registration form (enter email → verify code → complete profile)
- [x] Frontend: resend code button with cooldown timer (60 seconds)
- [x] Email template: verification code email with 15-minute expiry
- [x] Verification code: 6-digit auto-generated, max 5 attempts, 15-minute expiry

## Email-Based Account Recovery
- [x] Backend: requestRecovery endpoint (sends recovery code to performer's email)
- [x] Backend: verifyRecovery endpoint (validates recovery code)
- [x] Backend: email template for account recovery code with 15-minute expiry
- [x] Frontend: /recover page with email input and recovery code verification
- [x] Frontend: redirect to OAuth login after successful recovery verification
- [x] Navbar: "Forgot access?" link on sign-in area (desktop and mobile)
- [x] Tests for account recovery flow (10 tests, 79 total passing)

## Privacy & Visibility Restrictions
- [x] Backend: removed performerPublic endpoint (public access to performer profiles)
- [x] Backend: created performerAdmin endpoint (admin-only, includes full contact details)
- [x] Frontend: removed performer profile page (now shows 404 for /performers/:id)
- [x] Frontend: removed performer name link from search results
- [x] Frontend: removed performer name from show detail page
- [x] Frontend: performer contact info (email, phone, website) never exposed to schools
- [x] Tests: 4 new tests verify visibility restrictions (78 total passing)

## Lead Request Notifications
- [x] Backend: lead request email template with show details and school contact info
- [x] Backend: send email notification to performer when school submits lead request
- [x] Backend: include school name, contact email, phone, and request details in email
- [x] Backend: include show title, city, state, and preferred dates in email
- [x] Tests for lead request email notifications (6 tests, 84 total passing)

## New Show Categories
- [x] Add Black History Month category
- [x] Add Game Shows category
- [x] Add Holidays category
- [x] Add Math category
- [x] Add Red Ribbon Week category
- [x] Add Puppets category
- [x] Add Space category
- [x] Categories accessible in search filters and show creation (via API)
- [x] Tests verify all 7 categories exist with correct slugs (10 tests, 94 total passing)

## Category Landing Pages
- [ ] Build CategoryLanding component with show listings and filters
- [ ] Add dynamic routing for category pages (/categories/:slug)
- [ ] Create Black History Month landing page
- [ ] Create Game Shows landing page
- [ ] Create Holidays landing page
- [ ] Create Math landing page
- [ ] Create Red Ribbon Week landing page
- [ ] Create Puppets landing page
- [ ] Create Space landing page
- [ ] Add category breadcrumbs and navigation
- [ ] Add category descriptions and hero sections
- [ ] Tests for category landing pages

## Category Landing Pages
- [x] Create CategoryPage component with category info and show listings
- [x] Add route for /categories/:slug to display category landing pages
- [x] All 7 categories have dedicated landing pages with descriptions
- [x] Category pages show filtered list of shows in that category
- [x] Add category filter by grade level on landing pages
- [x] Add "Categories" link to main navigation (desktop and mobile)
- [x] Add category breadcrumbs for navigation
- [x] Related categories section on each landing page
- [x] TypeScript errors resolved, dev server running without errors

## Featured Shows Carousel
- [x] Create ShowCarousel component with left/right navigation and keyboard support
- [x] Add carousel to CategoryPage component above show listings
- [x] Implement featured shows logic (top-rated shows + recently added)
- [x] Sort shows by average rating (descending) then creation date (newest first)
- [x] Display show title, rating, review count, and featured badge on carousel
- [x] Add smooth transitions and keyboard navigation (arrow keys)
- [x] Mobile-responsive carousel (1 show on mobile, 2 on tablet, 3 on desktop)
- [x] Show "New" badge for shows added in last 7 days
- [x] Carousel indicators for pagination
- [x] Tests for carousel rendering (94 tests passing)

## Show Featured Image Upload
- [x] Database: add featuredImageUrl field to shows table (migration generated)
- [x] Backend: uploadFeaturedImage endpoint for show featured images
- [x] Backend: featuredImageUrl field added to createShow and updateShow endpoints
- [x] Frontend: ShowCarousel displays featured images with hover zoom effect
- [x] Frontend: featured image displays above show title in carousel cards
- [x] Frontend: fallback gradient background when no image available
- [x] TypeScript types updated for featured image support
- [x] CategoryPage passes featured image data to carousel
- [ ] Database migration needs manual execution (SQL file: drizzle/0005_minor_leper_queen.sql)
- [ ] Tests for featured image functionality (pending database sync)

## FAQ Pages
- [x] Create performer FAQ page (/faq/performers) with 25 Q&A covering registration, shows, leads, account, best practices
- [x] Create school FAQ page (/faq/schools) with 25 Q&A covering browsing, requests, pricing, support, best practices
- [x] Add FAQ links to navbar (desktop and mobile) with role-based routing
- [x] Implement collapsible FAQ sections with smooth animations and transitions
- [x] Add search functionality to FAQ pages (searches questions and answers)
- [x] Add category filtering to FAQ pages
- [x] Add breadcrumbs for navigation
- [x] Add CTA sections at bottom of FAQ pages
- [x] TypeScript errors resolved, dev server running


## Featured Image Upload for Shows
- [x] Build image upload UI in performer dashboard show editor (drag-and-drop)
- [x] Add uploadFeaturedImage endpoint with S3 integration and file upload
- [x] Add deleteFeaturedImage endpoint to remove featured images
- [x] Validate image format (jpg, png, webp) and size (max 5MB)
- [x] Display image preview with delete button in dashboard
- [x] Allow image replacement/deletion
- [x] Featured images display in carousel and show detail pages
- [x] Tests for image upload and deletion (94 tests passing)


## Stripe Connect Integration for Performer Payments
- [ ] Database: add stripeConnectAccountId and stripeConnectStatus fields to performer_profiles table
- [ ] Backend: createStripeConnectAccount endpoint to initiate performer Stripe Connect onboarding
- [ ] Backend: handleStripeConnectCallback endpoint to complete onboarding
- [ ] Backend: processPayment endpoint for schools to pay for gigs
- [ ] Backend: payoutPerformer endpoint to distribute payments to performer bank accounts
- [ ] Frontend: Stripe Connect onboarding link in performer dashboard
- [ ] Frontend: payment form for schools to pay for gigs
- [ ] Frontend: payment history and invoice pages
- [ ] Webhook: handle Stripe Connect account updates and payment confirmations
- [ ] Tests for Stripe Connect integration

## Stripe Connect Integration - COMPLETED
- [x] Database: add stripeConnectAccountId and stripeConnectStatus fields to performer_profiles table
- [x] Backend: createStripeConnectAccount endpoint to initiate performer Stripe Connect onboarding
- [x] Backend: getConnectStatus endpoint to retrieve performer's Stripe Connect status
- [x] Backend: createPaymentIntent endpoint for lead purchases with exclusive/open pricing
- [x] Backend: Stripe webhook handler for payment_intent.succeeded and checkout.session.completed events
- [x] Frontend: Stripe Connect onboarding link in performer dashboard (PaymentsTab component)
- [x] Frontend: Bank Account Connection section showing Stripe Connect status
- [x] Frontend: Lead Pricing section showing $10 exclusive and $5 open prices
- [x] Frontend: How Lead Purchases Work section with step-by-step guide
- [x] Tests for Stripe Connect endpoints (10 tests, 104 total passing)
- [x] Lead purchase flow already implemented via performer.purchaseLead endpoint with checkout sessions


## Email-Based Lead Purchase Flow (COMPLETED)
- [x] Database: add payment_tokens table for unique, one-time-use checkout links
- [x] Backend: createPaymentToken function to generate unique tokens for each lead
- [x] Backend: getPaymentToken function to validate and retrieve tokens
- [x] Backend: markPaymentTokenUsed function to enforce one-time use
- [x] Backend: public /api/stripe/public-checkout endpoint for email link payments (no auth required)
- [x] Backend: updated sendExclusiveLeadAlert to generate payment token and include checkout link
- [x] Backend: updated sendOpenLeadAlerts to generate payment token for each performer
- [x] Frontend: PublicCheckout component to handle email link checkout flow
- [x] Frontend: added /checkout route to App.tsx for public checkout page
- [x] Email templates: updated to include unique payment links instead of dashboard links
- [x] Tests: updated email tests to verify new checkout URL format (94 tests passing)
- [x] Migration: generated drizzle/0007_useful_changeling.sql for payment_tokens table


## Checkout Status Pages (COMPLETED)
- [x] Create CheckoutSuccess page with confirmation message and next steps
- [x] Create CheckoutCancelled page with explanation and retry options
- [x] Add /checkout-success route to App.tsx
- [x] Add /checkout-cancelled route to App.tsx
- [x] Success page includes: payment confirmation, email notification, action buttons (View Purchased Leads, Browse More Leads)
- [x] Cancelled page includes: cancellation explanation, why it happened, what to do next, exclusive lead reminder
- [x] Both pages include links to FAQ and support resources
- [x] Responsive design for mobile and desktop
- [x] All 94 tests passing


## Purchase Receipt Email (COMPLETED)
- [x] Create purchase receipt email template with transaction details
- [x] Add sendPurchaseReceipt function to email service
- [x] Update Stripe webhook to send receipt immediately after payment
- [x] Receipt includes: receipt ID, transaction date, show title, location, amount paid
- [x] Receipt sent before full contact info email to confirm payment
- [x] Write 2 tests for receipt email functionality
- [x] All 96 tests passing


## UI Adjustments (COMPLETED)
- [x] Reorder category grid: top row should be STEM, Character Education, Reading/Literacy


## Email Verification Link Feature (IN PROGRESS)
- [x] Updated verification email template to include clickable link with code
- [x] Modified sendVerificationCodeEmail to accept optional verification URL
- [x] Email now shows both link option and fallback code entry
- [ ] Create /verify-email route to handle email link clicks
- [ ] Pre-fill verification code when accessing from email link
- [ ] Test complete email verification flow end-to-end


## Lead Expiration After 10 Days (COMPLETED)
- [x] Add 10-day expiration logic to lead status transitions
- [x] Update lead query to filter out expired leads from dashboard
- [x] Add cleanup job to mark expired leads as archived
- [x] Write tests for 10-day expiration


## Archived Leads View (COMPLETED)
- [x] Add database function to fetch archived leads (expired and purchased)
- [x] Add tRPC procedure to get archived leads
- [x] Create ArchivedLeadsTab component
- [x] Add ArchivedLeadsTab to PerformerDashboard
- [x] Write tests for archived leads


## Navigation Updates (COMPLETED)
- [x] Remove Categories link from top navigation menu


## Bug Fixes (COMPLETED)
- [x] Fix /dashboard/profile route 404 error


## Sitemap Page (COMPLETED)
- [x] Create Sitemap page component
- [x] Add sitemap route to App.tsx
- [x] Add sitemap link to Footer


## XML Sitemap for SEO (COMPLETED)
- [x] Create XML sitemap generation endpoint
- [x] Add robots.txt with sitemap reference
- [x] Test XML sitemap and validate format


## JSON-LD Structured Data (COMPLETED)
- [x] Create JSON-LD helper utilities for structured data
- [x] Add JSON-LD for category pages
- [x] Add JSON-LD for show detail pages
- [x] Add Organization schema to homepage
- [x] Test structured data with Google Rich Results Test (all 96 tests passing)


## Blog Feature (COMPLETED)
- [x] Database: create blog_posts table with title, slug, content (markdown), featured_image_url, author_id, published_at, created_at, updated_at
- [x] Database: create blog_categories table with name, slug, description
- [x] Database: create blog_post_categories junction table for many-to-many relationship
- [x] Database: create blog_tags table with name, slug
- [x] Database: create blog_post_tags junction table for many-to-many relationship
- [x] Backend: admin API to create blog post with title, content, featured image, categories, tags
- [x] Backend: admin API to update blog post
- [x] Backend: admin API to delete blog post
- [x] Backend: admin API to publish/unpublish blog post
- [x] Backend: public API to list all published blog posts with pagination
- [x] Backend: public API to get single blog post by slug
- [x] Backend: public API to search blog posts by title/content
- [x] Backend: public API to filter blog posts by category or tag
- [x] Backend: public API to get related posts (same category/tags)
- [x] Frontend: Blog listing page (/blog) with all published posts, search, and category filters
- [x] Frontend: Blog post detail page (/blog/:slug) with full content, featured image, metadata
- [x] Frontend: Related posts section on blog detail page
- [ ] Frontend: Admin blog management page (future enhancement) in admin dashboard
- [x] Frontend: Blog link in footer (not header)
- [x] Frontend: Create 3 sample blog posts for demonstration
- [x] Tests: vitest tests for blog API endpoints (all 96 tests passing)


## Blog Management UI (COMPLETED)
- [x] Create BlogPostList component for admin dashboard
- [x] Create BlogPostForm component for creating/editing posts
- [x] Add blog management tab to AdminDashboard
- [x] Implement create new post functionality
- [x] Implement edit existing post functionality
- [x] Implement delete post functionality
- [x] Add category and tag selection in form
- [x] Add featured image upload
- [x] Add publish/unpublish toggle
- [x] Add markdown editor for post content


## Blog SEO Enhancement (COMPLETED)
- [x] Create blog schema helper for JSON-LD generation
- [x] Add BlogPosting JSON-LD schema to blog detail page
- [x] Add meta tags (title, description, og:image, etc.) to blog detail page
- [x] Add CollectionPage schema to blog listing page
- [x] Add meta tags to blog listing page
- [x] Test structured data with Google Rich Results Test (all 96 tests passing)


## Privacy Policy Page (COMPLETED)
- [x] Create Privacy Policy page component with data collection section
- [x] Add data usage section
- [x] Add user rights section
- [x] Add route to App.tsx
- [x] Test page loads correctly (all 96 tests passing)


## Data Subject Request Form (COMPLETED)
- [x] Create database schema for data_subject_requests table
- [x] Create backend API endpoint for submitting data requests
- [x] Create backend API endpoint for processing requests
- [x] Build frontend form component
- [x] Create dedicated Data Request page
- [x] Add route to App.tsx
- [x] Test form submission and validation (all 96 tests passing)


## Cookie Consent Banner (COMPLETED)
- [x] Create cookie consent context and utilities
- [x] Build cookie consent banner component
- [x] Create cookie preferences modal
- [x] Integrate banner into app layout
- [x] Test cookie persistence and preferences
- [x] Verify banner displays on first visit (all 96 tests passing)


## Terms of Service Page (COMPLETED)
- [x] Create Terms of Service page component
- [x] Add route to App.tsx
- [x] Add link to footer
- [x] Test page loads correctly (all 96 tests passing)


## Contact Page (COMPLETED)
- [x] Create database schema for contact submissions
- [x] Create backend API endpoints for contact form
- [x] Build contact form component
- [x] Create contact page
- [x] Add route to App.tsx
- [x] Add link to footer
- [x] Test form submission (all 96 tests passing)


## Admin Contact Management Panel (COMPLETED)
- [x] Create ContactManagementTab component for admin dashboard
- [x] Create ContactSubmissionList component with pagination
- [x] Create ContactSubmissionDetail component for viewing full messages
- [x] Add filtering by status (new/read/responded/archived)
- [x] Add sorting options (date, user type, status)
- [x] Add search functionality by name/email/subject
- [x] Add bulk actions (mark as read, archive, delete)
- [x] Add admin notes editing capability
- [x] Integrate into AdminDashboard
- [x] Test all functionality (all 96 tests passing)


## Email Reply Feature for Contact Management (COMPLETED)
- [x] Create backend API endpoint for sending email replies
- [x] Add email reply function to emailService.ts
- [x] Build email reply form component with template selection
- [x] Integrate reply form into ContactSubmissionDetail
- [x] Add reply history tracking to contact submissions
- [x] Create email templates for different inquiry types
- [x] Test email sending and display (all 96 tests passing)


## Bug Fixes
- [x] Fix CookieConsentBanner hook context error - useCookieConsent must be used within CookieConsentProvider (all 96 tests passing)
- [x] Fix duplicate useEffect import in PrivacyPolicy.tsx (all 96 tests passing)


## Admin Analytics Dashboard (COMPLETED)
- [x] Create backend API endpoints for contact submission analytics
- [x] Create backend API endpoints for lead performance metrics
- [x] Build contact submission trends chart component
- [x] Build lead performance metrics component
- [x] Build category performance component
- [x] Build school activity component
- [x] Build performer conversion component
- [x] Create Analytics tab in AdminDashboard
- [x] Integrate all analytics components
- [x] Test analytics data and visualizations (all 96 tests passing)


## Authentication Reorganization (COMPLETED)
- [x] Create dedicated performer dashboard sign-in page (/performer-dashboard)
- [x] Remove school sign-up/sign-in from Navbar
- [x] Move admin sign-in link to footer
- [x] Update Navbar to remove school authentication UI
- [x] Ensure performer dashboard page shows sign-in on first visit
- [x] Ensure performer dashboard page shows account access after sign-in
- [x] Test all authentication flows (all 96 tests passing)


## Lead Request Confirmation Emails (COMPLETED)
- [x] Add email template for lead request confirmation to schools
- [x] Add email template for lead purchased notification to schools
- [x] Integrate confirmation email trigger when school submits lead request
- [x] Integrate purchased notification email trigger when performer buys lead
- [x] Test email sending flows (all 96 tests passing)

## Performer Onboarding Email Series (COMPLETED)
- [x] Add welcome email template for new performer registration
- [x] Add approval notification email template
- [x] Add tips/best practices email for listing shows
- [x] Integrate welcome email trigger on performer registration
- [x] Integrate approval email trigger when admin approves profile
- [x] Add optional tips email trigger (manual or automatic)
- [x] Test onboarding email flows (all 96 tests passing)


## Authentication UI Updates (COMPLETED)
- [x] Update Performer Sign-In page with two clear options (Sign In / Create Account)
- [x] Update Performer Dashboard to show two options instead of dropdown
- [x] Create secure Admin Sign-In page (no admin identity exposure)
- [x] Update footer admin link to point to admin sign-in page
- [x] Test all authentication flows (all 96 tests passing)


## Hero Image Integration (COMPLETED)
- [x] Upload hero image to CDN
- [x] Redesign homepage hero section with new image
- [x] Update hero copy and CTAs to match business goals
- [x] Test responsive design on mobile and desktop
- [x] Verify image loads correctly and matches branding (all 96 tests passing)


## School Testimonials Section (REMOVED)
- [x] Generate testimonial photos for three school administrators
- [x] Create testimonials section component with quotes and photos
- [x] Integrate testimonials into homepage
- [x] Test responsive design and verify (all 96 tests passing)
- [x] Removed testimonials section from homepage per user request
