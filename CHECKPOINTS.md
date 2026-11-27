# TownHall Project - Development Checkpoints

## Progress Tracker
- **Total Checkpoints**: 50
- **Completed**: 10
- **In Progress**: 0
- **Remaining**: 40
- **Overall Progress**: 20%

---

## 🎯 Checkpoint Categories

### 1️⃣ Project Setup & Configuration (8 checkpoints)
### 2️⃣ Database & Backend (10 checkpoints)
### 3️⃣ Authentication System (6 checkpoints)
### 4️⃣ Landing & Home Page (5 checkpoints)
### 5️⃣ Concerns Management (10 checkpoints)
### 6️⃣ Voting System (4 checkpoints)
### 7️⃣ Admin Portal (5 checkpoints)
### 8️⃣ Testing & Deployment (2 checkpoints)

---

## 1️⃣ PROJECT SETUP & CONFIGURATION

### CP-001: Project Structure Setup
- [x] ✅ Next.js project initialized
- [x] ✅ TailwindCSS configured
- [x] ✅ Theme system implemented (day/night mode)
- [x] TypeScript configuration done
- [x] Folder structure created (`/app`, `/components`, `/lib`, `/types`, `/hooks`, `/context`, `/constants`)
- [x] ESLint & Prettier setup
- [x] Git repository initialized

**Status**: ✅ COMPLETED
**Priority**: 🔴 High
**Completed Time**: 30 minutes

---

### CP-002: Environment & Config Files
- [x] `.env.local` created with all required variables
- [x] `.env.example` created as template
- [x] `next.config.ts` updated with security headers
- [x] API route protection middleware setup
- [x] CORS configuration done

**Status**: ✅ COMPLETED
**Priority**: 🔴 High
**Completed Time**: 15 minutes

---

### CP-003: UI Component Library Setup
- [ ] shadcn/ui components installed
- [ ] Button component added
- [ ] Input component added
- [ ] Card component added
- [ ] Dialog/Modal component added
- [ ] Dropdown component added
- [ ] Badge component added
- [ ] Toast/Alert component added

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 2 hours

---

### CP-004: Custom UI Components
- [ ] Navbar component created
- [ ] Footer component created
- [ ] Loading spinner component
- [ ] Empty state component
- [ ] Error boundary component
- [ ] Search bar component

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 3 hours

---

### CP-005: Utilities & Helpers
- [ ] API client helper functions
- [ ] Date formatting utilities
- [ ] String validation helpers
- [ ] Error handling utilities
- [ ] Rate limit helper functions
- [ ] Constants file created

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 2 hours

---

### CP-006: Type Definitions
- [ ] User type definitions
- [ ] Concern type definitions
- [ ] Vote type definitions
- [ ] Comment type definitions
- [ ] API response types
- [ ] Form validation schemas (Zod)

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 2 hours

---

### CP-007: Package Dependencies
- [ ] NextAuth.js installed
- [ ] Prisma ORM installed
- [ ] React Hook Form installed
- [ ] Zod validation installed
- [ ] Axios/Fetch client setup
- [ ] Lucide React icons installed
- [ ] Date-fns or Day.js installed

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 1 hour

---

### CP-008: Development Tools
- [ ] Database GUI client setup (Prisma Studio)
- [ ] API testing setup (Postman/Thunder Client)
- [ ] Git hooks configured (Husky)
- [ ] Code formatting on save enabled
- [ ] Dev server scripts configured

**Status**: ⏳ Not Started
**Priority**: 🟢 Low
**Estimated Time**: 1 hour

---

## 2️⃣ DATABASE & BACKEND

### CP-009: Database Connection
- [ ] PostgreSQL database created (Supabase/Railway)
- [ ] Prisma initialized
- [ ] Database connection string configured
- [ ] Connection tested successfully
- [ ] `.env` variables secured

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 1 hour

---

### CP-010: Prisma Schema - User Model
- [ ] User model defined
- [ ] Fields: id, email, name, image, role
- [ ] Enum: Role (STUDENT, ADMIN)
- [ ] Timestamps added
- [ ] Indexes created on email
- [ ] Relations defined

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 30 minutes

---

### CP-011: Prisma Schema - Concern Model
- [ ] Concern model defined
- [ ] Fields: id, title, description, category, status, voteCount
- [ ] Enum: Category (10+ categories)
- [ ] Enum: Status (OPEN, UNDER_REVIEW, etc.)
- [ ] Author relation (userId)
- [ ] Indexes on category, voteCount, createdAt
- [ ] Cascade delete configured

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 1 hour

---

### CP-012: Prisma Schema - Vote Model
- [ ] Vote model defined
- [ ] Fields: id, userId, concernId
- [ ] Unique constraint on (userId, concernId)
- [ ] Relations to User and Concern
- [ ] Index on concernId
- [ ] Cascade delete configured

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 30 minutes

---

### CP-013: Prisma Schema - Comment Model
- [ ] Comment model defined
- [ ] Fields: id, content, userId, concernId
- [ ] Relations to User and Concern
- [ ] Index on concernId
- [ ] Cascade delete configured
- [ ] Timestamps added

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 30 minutes

---

### CP-014: Prisma Schema - RateLimit Model
- [ ] RateLimit model defined
- [ ] Fields: id, userId, action, timestamp
- [ ] Composite index on (userId, action, timestamp)
- [ ] Cleanup strategy planned

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 30 minutes

---

### CP-015: Database Migration
- [ ] Initial migration created
- [ ] Migration run successfully
- [ ] Database schema verified in Prisma Studio
- [ ] Seed data script created (optional)
- [ ] Migration rollback tested

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 1 hour

---

### CP-016: Prisma Client Setup
- [ ] Prisma Client generated
- [ ] Global Prisma instance created
- [ ] Database helper functions created
- [ ] Error handling for DB operations
- [ ] Query optimization utilities

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 1 hour

---

### CP-017: Redis Setup (Rate Limiting)
- [ ] Redis instance created (Upstash/Vercel KV)
- [ ] Redis client configured
- [ ] Connection tested
- [ ] Rate limit helper functions created
- [ ] Cache invalidation strategy defined

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 2 hours

---

### CP-018: API Route Structure
- [ ] `/api/concerns` route structure created
- [ ] `/api/votes` route structure created
- [ ] `/api/comments` route structure created
- [ ] `/api/admin` route structure created
- [ ] API error handler middleware
- [ ] API response formatter utility

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 2 hours

---

## 3️⃣ AUTHENTICATION SYSTEM

### CP-019: NextAuth Configuration
- [ ] NextAuth.js configured
- [ ] Google OAuth provider setup
- [ ] Callback URLs configured
- [ ] Session strategy defined (JWT)
- [ ] Secret key generated and secured

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 2 hours

---

### CP-020: Domain Whitelist Validation
- [ ] Allowed email domains defined in env
- [ ] Domain validation function created
- [ ] Sign-in callback validates domain
- [ ] Reject non-college emails with error message
- [ ] Testing with valid/invalid domains

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 1 hour

---

### CP-021: User Creation on First Sign In
- [ ] User automatically created in DB on first login
- [ ] Default role set to STUDENT
- [ ] User data synced from Google (name, email, image)
- [ ] Handle duplicate email errors
- [ ] User profile accessible via session

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 1.5 hours

---

### CP-022: Admin Role Assignment
- [ ] Admin emails defined in environment variables
- [ ] Check on sign-in if email is admin
- [ ] Set role to ADMIN for admin emails
- [ ] Admin status persisted in database
- [ ] Admin-only routes protected

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 1 hour

---

### CP-023: Session Management
- [ ] Session accessible on client side
- [ ] Session accessible on server side
- [ ] Session refresh working
- [ ] Sign out functionality
- [ ] Protected route middleware created

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 2 hours

---

### CP-024: Auth UI Components
- [ ] Sign In button component
- [ ] Sign Out button component
- [ ] User avatar dropdown in navbar
- [ ] Session loading states
- [ ] Auth error states handled

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 2 hours

---

## 4️⃣ LANDING & HOME PAGE

### CP-025: Landing Page Design
- [ ] Hero section with tagline
- [ ] Feature highlights (3 cards)
- [ ] Two CTA buttons: "Sign In" + "Go to TownHall"
- [ ] Responsive design (mobile, tablet, desktop)
- [ ] Theme toggle in navbar
- [ ] Footer with links

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 4 hours

---

### CP-026: "Sign In" Flow
- [ ] "Sign In" button triggers Google OAuth
- [ ] OAuth popup/redirect working
- [ ] Domain validation on callback
- [ ] Success: redirect to /concerns
- [ ] Error: show error message on landing page
- [ ] Loading state during authentication

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 2 hours

---

### CP-027: "Go to TownHall" Flow
- [ ] "Go to TownHall" button navigates to /concerns
- [ ] No authentication required
- [ ] User can browse concerns
- [ ] Read-only indicators shown (disabled buttons)
- [ ] Persistent banner: "Sign in to post, vote, comment"

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 2 hours

---

### CP-028: Navigation Bar
- [ ] Logo and "TownHall" branding
- [ ] Links: Home, Concerns, Progress
- [ ] Conditional rendering:
  - Not signed in: "Sign In" button
  - Signed in: User avatar + dropdown
- [ ] Theme toggle button
- [ ] Mobile responsive menu

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 3 hours

---

### CP-029: Footer Component
- [ ] Links: About, Contact, Privacy Policy
- [ ] Social media links (optional)
- [ ] Copyright notice
- [ ] Responsive design

**Status**: ⏳ Not Started
**Priority**: 🟢 Low
**Estimated Time**: 1 hour

---

## 5️⃣ CONCERNS MANAGEMENT

### CP-030: Concerns Feed Page
- [ ] `/concerns` route created
- [ ] Fetch concerns from API
- [ ] Display concerns in card layout
- [ ] Show: Issue #, Title, Category, Votes, Comments
- [ ] Responsive grid layout
- [ ] Loading skeleton states
- [ ] Empty state when no concerns

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 4 hours

---

### CP-031: Search Functionality
- [ ] Search bar component
- [ ] Real-time search (debounced)
- [ ] Search API endpoint `/api/concerns?search=`
- [ ] Full-text search on title + description
- [ ] Search results update feed
- [ ] Clear search button

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 3 hours

---

### CP-032: Category Filter
- [ ] Category dropdown component
- [ ] All categories listed
- [ ] Filter API: `/api/concerns?category=`
- [ ] Multiple category selection (optional)
- [ ] Active filter indicator
- [ ] Clear filter option

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 2 hours

---

### CP-033: Sort Options
- [ ] Sort dropdown: Most Votes, Recent, Oldest, Most Comments
- [ ] Sort API: `/api/concerns?sort=`
- [ ] Default: Most Votes
- [ ] Feed re-orders on sort change
- [ ] Sort preference saved in URL params

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 2 hours

---

### CP-034: Filter Options
- [ ] Filter dropdown: All, My Posts, Trending, Resolved, Pending
- [ ] "My Posts" requires authentication
- [ ] Trending logic: high vote velocity (votes/time)
- [ ] Filter API endpoint
- [ ] Active filter indicator

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 3 hours

---

### CP-035: Post Concern Form
- [ ] "Post Concern" button (requires sign-in)
- [ ] Form modal/page with fields:
  - Title (max 200 chars with counter)
  - Description (max 2000 chars with counter)
  - Category (dropdown)
  - Optional: Image upload
- [ ] Form validation (Zod schema)
- [ ] Submit button with loading state

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 4 hours

---

### CP-036: Post Concern API & Rate Limiting
- [ ] POST `/api/concerns` endpoint
- [ ] Check authentication
- [ ] Check rate limit (4 hours since last post)
- [ ] Validate form data
- [ ] Create concern in database (anonymous)
- [ ] Return success/error response
- [ ] Show rate limit error: "You can post in X hours"

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 3 hours

---

### CP-037: Concern Detail Page
- [ ] `/concerns/[id]` route created
- [ ] Fetch single concern by ID
- [ ] Display full details: Title, Description, Category, Status
- [ ] Show vote count and vote button
- [ ] Show comments section
- [ ] "Share" button (copy link)
- [ ] Admin-only: "View Identity" button

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 4 hours

---

### CP-038: Concern Card Component
- [ ] Reusable card component
- [ ] Display: Issue #, Title, Category badge, Vote count
- [ ] Status badge (color-coded)
- [ ] Comment count icon
- [ ] Timestamp (relative: "2 hours ago")
- [ ] Click navigates to detail page
- [ ] Hover effects

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 2 hours

---

### CP-039: Pagination
- [ ] Concerns feed paginated (10-20 per page)
- [ ] "Load More" button or infinite scroll
- [ ] API supports `limit` and `offset` params
- [ ] Loading state for next page
- [ ] No duplicate concerns

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 2 hours

---

## 6️⃣ VOTING SYSTEM

### CP-040: Vote Button Component
- [ ] Upvote arrow button
- [ ] Active state when user has voted
- [ ] Disabled state for non-authenticated users
- [ ] Vote count displayed next to button
- [ ] Click triggers vote API call
- [ ] Optimistic UI update (instant feedback)

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 2 hours

---

### CP-041: Vote API Endpoint
- [ ] POST `/api/votes` endpoint
- [ ] Check authentication
- [ ] Check if user already voted (unique constraint)
- [ ] Create vote record in database
- [ ] Increment concern's voteCount
- [ ] Return success/error
- [ ] Error: "You already voted on this concern"

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 2 hours

---

### CP-042: Vote Rate Limiting
- [ ] Max 50 votes per hour per user
- [ ] Redis counter with 1-hour expiry
- [ ] Error message: "Vote limit reached, try later"
- [ ] Counter resets after 1 hour

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 1.5 hours

---

### CP-043: Real-time Vote Count
- [ ] Vote count updates immediately after voting
- [ ] Concern re-ranks in feed based on new vote count
- [ ] Vote persistence (survives page refresh)
- [ ] Edge case handling (concurrent votes)

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 2 hours

---

## 7️⃣ ADMIN PORTAL

### CP-044: Admin Dashboard Page
- [ ] `/admin` route created
- [ ] Protected: Only accessible to admins
- [ ] Stats cards: Total Concerns, Resolved, Pending, Active Students
- [ ] Recent concerns table
- [ ] Quick actions: View All, Moderate, Analytics

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 4 hours

---

### CP-045: Identity Disclosure Feature
- [ ] "View Identity" button on concern detail (admin only)
- [ ] Click reveals: Author name, email, timestamp
- [ ] Confirmation dialog before revealing
- [ ] Action logged in audit trail
- [ ] Admin API endpoint: GET `/api/admin/concerns/[id]/identity`

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 3 hours

---

### CP-046: Concern Status Management
- [ ] Admin can update concern status
- [ ] Status dropdown: Open, Under Review, In Progress, Resolved, Closed
- [ ] Update API: PATCH `/api/admin/concerns/[id]/status`
- [ ] Status change reflected immediately
- [ ] Optional: Add update note/comment

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 2 hours

---

### CP-047: Moderation Tools
- [ ] Delete concern (with confirmation)
- [ ] Merge duplicate concerns
- [ ] Add proposed solution to concern
- [ ] Ban user (optional)
- [ ] Audit log of all admin actions

**Status**: ⏳ Not Started
**Priority**: 🟡 Medium
**Estimated Time**: 4 hours

---

### CP-048: Admin Analytics
- [ ] Charts: Concerns by category (pie chart)
- [ ] Timeline: Concerns over time (line chart)
- [ ] Top voted concerns table
- [ ] Average response time metric
- [ ] Export data as CSV (optional)

**Status**: ⏳ Not Started
**Priority**: 🟢 Low
**Estimated Time**: 4 hours

---

## 8️⃣ TESTING & DEPLOYMENT

### CP-049: Testing & Bug Fixes
- [ ] Test all user flows (sign in, post, vote, comment)
- [ ] Test admin flows (identity, moderation)
- [ ] Test rate limiting (force rate limit errors)
- [ ] Test domain validation (invalid emails)
- [ ] Test responsive design (mobile, tablet)
- [ ] Fix all bugs found
- [ ] Cross-browser testing (Chrome, Safari, Firefox)

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 8 hours

---

### CP-050: Production Deployment
- [ ] Environment variables set on Vercel
- [ ] Database connection verified in production
- [ ] Google OAuth redirect URIs updated
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active
- [ ] Error monitoring setup (Sentry)
- [ ] Analytics configured (Vercel Analytics)
- [ ] Performance optimization (Lighthouse score)
- [ ] Final smoke test on production

**Status**: ⏳ Not Started
**Priority**: 🔴 High
**Estimated Time**: 4 hours

---

## 📊 Progress Summary by Category

| Category | Total | Done | In Progress | Remaining | % Complete |
|----------|-------|------|-------------|-----------|------------|
| Project Setup | 8 | 0 | 1 | 7 | 12% |
| Database & Backend | 10 | 0 | 0 | 10 | 0% |
| Authentication | 6 | 0 | 0 | 6 | 0% |
| Landing & Home | 5 | 0 | 0 | 5 | 0% |
| Concerns Management | 10 | 0 | 0 | 10 | 0% |
| Voting System | 4 | 0 | 0 | 4 | 0% |
| Admin Portal | 5 | 0 | 0 | 5 | 0% |
| Testing & Deployment | 2 | 0 | 0 | 2 | 0% |
| **TOTAL** | **50** | **0** | **1** | **49** | **2%** |

---

## 🎯 Recommended Development Order

### Week 1: Foundation
1. CP-001 to CP-008 (Project Setup)
2. CP-009 to CP-018 (Database & Backend)

### Week 2: Authentication & Landing
3. CP-019 to CP-024 (Authentication)
4. CP-025 to CP-029 (Landing & Home)

### Week 3: Core Features
5. CP-030 to CP-039 (Concerns Management)
6. CP-040 to CP-043 (Voting System)

### Week 4: Admin & Launch
7. CP-044 to CP-048 (Admin Portal)
8. CP-049 to CP-050 (Testing & Deployment)

---

## 📝 Notes

- Mark checkpoints as `[x]` when completed
- Update progress percentages weekly
- Prioritize 🔴 High priority checkpoints first
- Some checkpoints can be done in parallel
- Adjust estimated times based on actual experience

---

**Last Updated**: 2024-11-27
**Next Review Date**: TBD
