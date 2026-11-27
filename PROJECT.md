# TownHall - College Student Concerns Portal

## 📋 Project Overview

TownHall is an anonymous student concerns portal for college students to raise, discuss, and vote on campus issues. Students can post concerns anonymously, vote on existing concerns, and track their progress. Only admins can see the real identity behind anonymous posts.

---

## 🎯 Core Features

### Student Portal Features

1. **Authentication System**
   - Google OAuth with college email domain restriction
   - Allowed domains: `@rishihood.edu.in`, `@subdomain.rishihood.edu.in` (configurable)
   - Two landing options:
     - **"Sign In"** - Authenticate with Google using college email (required for posting, voting, commenting)
     - **"Go to TownHall"** - Browse concerns in read-only mode (no authentication needed)

2. **Concern Management**
   - **Post Concerns**: Students can post concerns anonymously
   - **Search**: Full-text search across all concerns
   - **Category Filter**: Filter by categories (Administration, Infrastructure, Academics, etc.)
   - **Sort Options**: 
     - Most votes (default)
     - Recent
     - Oldest
     - Most commented
   - **Filter Options**:
     - All posts
     - My posts
     - Trending (high vote velocity)
     - Resolved
     - Pending

3. **Voting System (Reddit-style)**
   - Upvote concerns to increase visibility
   - One vote per user per concern
   - Vote count determines ranking
   - Real-time vote count updates
   - Concerns with more votes appear higher

4. **Anonymity**
   - All posts are anonymous to other students
   - Student names/emails are never shown publicly
   - Display format: "Anonymous Student" or "Issue #123"
   - Only admins can see real identity

5. **Progress Tracking**
   - Students can track status of their concerns
   - Status types: Open, Under Review, In Progress, Resolved, Closed
   - Timeline view of concern updates

### Admin Portal Features

1. **Identity Disclosure**
   - View real Gmail/identity of concern poster
   - Audit trail of who posted what
   - Contact students directly if needed

2. **Concern Moderation**
   - Review and categorize concerns
   - Update concern status
   - Merge duplicate concerns
   - Delete spam/inappropriate content
   - Add proposed solutions

3. **Analytics Dashboard**
   - Total concerns by category
   - Most voted concerns
   - Response time metrics
   - Student engagement stats

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 16.3.1 (React 19)
- **Styling**: TailwindCSS + shadcn/ui components
- **Theme**: Custom day/night mode system
- **State Management**: React Context API + hooks
- **HTTP Client**: Fetch API / Axios
- **Form Handling**: React Hook Form + Zod validation
- **Icons**: Lucide React

### Backend
- **Framework**: Next.js API Routes (serverless)
- **Database**: PostgreSQL (Supabase or Railway)
- **ORM**: Prisma
- **Authentication**: NextAuth.js with Google OAuth
- **Rate Limiting**: Redis (Upstash) or Vercel KV
- **File Storage**: Vercel Blob or Supabase Storage (for attachments)

### Infrastructure
- **Hosting**: Vercel
- **Database**: Supabase / Railway PostgreSQL
- **Cache/Rate Limit**: Upstash Redis
- **Domain**: Custom domain with SSL
- **Monitoring**: Vercel Analytics + Sentry

---

## 📊 Database Schema

```prisma
// User Model
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  image         String?
  role          Role      @default(STUDENT)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  concerns      Concern[]
  votes         Vote[]
  comments      Comment[]
  
  @@index([email])
}

enum Role {
  STUDENT
  ADMIN
}

// Concern Model
model Concern {
  id              String    @id @default(cuid())
  title           String
  description     String    @db.Text
  category        Category
  status          Status    @default(OPEN)
  voteCount       Int       @default(0)
  commentCount    Int       @default(0)
  authorId        String
  author          User      @relation(fields: [authorId], references: [id])
  votes           Vote[]
  comments        Comment[]
  proposedSolution String?  @db.Text
  resolvedAt      DateTime?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  @@index([category, voteCount])
  @@index([status])
  @@index([createdAt])
}

enum Category {
  ADMINISTRATION
  INFRASTRUCTURE
  ACADEMICS
  HOSTEL
  FOOD
  TRANSPORT
  LIBRARY
  SPORTS
  EVENTS
  OTHER
}

enum Status {
  OPEN
  UNDER_REVIEW
  IN_PROGRESS
  RESOLVED
  CLOSED
}

// Vote Model
model Vote {
  id          String   @id @default(cuid())
  userId      String
  concernId   String
  user        User     @relation(fields: [userId], references: [id])
  concern     Concern  @relation(fields: [concernId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  
  @@unique([userId, concernId])
  @@index([concernId])
}

// Comment Model
model Comment {
  id          String   @id @default(cuid())
  content     String   @db.Text
  userId      String
  concernId   String
  user        User     @relation(fields: [userId], references: [id])
  concern     Concern  @relation(fields: [concernId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@index([concernId])
}

// Rate Limit Tracking
model RateLimit {
  id          String   @id @default(cuid())
  userId      String
  action      String   // "POST_CONCERN", "VOTE", "COMMENT"
  timestamp   DateTime @default(now())
  
  @@index([userId, action, timestamp])
}
```

---

## 🚦 Rate Limiting Strategy

### 1. Post Concern Rate Limit
- **Limit**: 1 concern per 4 hours per student
- **Reason**: Prevent spam and encourage thoughtful submissions
- **Implementation**: Check last concern timestamp in database
- **Error Message**: "You can post another concern in X hours"

```typescript
// Rate limit: 1 concern every 4 hours
const CONCERN_COOLDOWN = 4 * 60 * 60 * 1000; // 4 hours in ms

async function checkConcernRateLimit(userId: string): Promise<boolean> {
  const lastConcern = await prisma.concern.findFirst({
    where: { authorId: userId },
    orderBy: { createdAt: 'desc' },
  });
  
  if (!lastConcern) return true;
  
  const timeSinceLastPost = Date.now() - lastConcern.createdAt.getTime();
  return timeSinceLastPost >= CONCERN_COOLDOWN;
}
```

### 2. Voting Rate Limit
- **Limit**: 1 vote per concern per user (permanent)
- **Additional**: Max 50 votes per hour
- **Reason**: Prevent vote manipulation
- **Implementation**: Unique constraint on (userId, concernId)

### 3. Comment Rate Limit
- **Limit**: 10 comments per hour
- **Reason**: Prevent spam in discussions
- **Implementation**: Redis counter with 1-hour expiry

### 4. Search Rate Limit
- **Limit**: 30 searches per minute
- **Reason**: Prevent API abuse
- **Implementation**: Redis sliding window

### 5. API Rate Limit (Global)
- **Limit**: 100 requests per minute per user
- **Implementation**: Redis with IP + userId tracking

---

## 🔐 Security & Privacy

### Anonymity Protection
1. **Database Level**:
   - Concerns table links to userId (for admin view only)
   - Public API responses never include author details
   - Display name always shows "Anonymous Student"

2. **API Level**:
   - Two separate endpoints:
     - `/api/concerns` (public, no author info)
     - `/api/admin/concerns` (admin only, includes author)
   - Middleware checks admin role before exposing identity

3. **Frontend Level**:
   - Student portal never receives author data
   - Admin portal requires separate authentication
   - Audit logs track when admins view identities

### Authentication
1. **Google OAuth**:
   - Domain whitelist validation
   - Email verification required
   - Session token with 7-day expiry

2. **Role-Based Access**:
   - Student: Can post, vote, comment
   - Admin: All student permissions + moderation + identity view

---

## 📱 User Flows

### Landing Page Flow

1. **Student visits TownHall homepage**
2. **Two options presented**:
   - **Option A: "Sign In"** 
     - Click → Google OAuth popup
     - Authenticate with college email
     - Domain validation (must be @rishihood.edu.in)
     - On success → Full access (post, vote, comment)
   
   - **Option B: "Go to TownHall"**
     - Click → Directly browse concerns feed
     - Read-only mode (can search, filter, view)
     - Cannot post, vote, or comment
     - Prompts to sign in when attempting restricted actions

### Student Flow: Post a Concern

1. Must be signed in (if not, redirected to Sign In)
2. Click "Post concern" button
3. Fill concern form:
   - Title (max 200 chars)
   - Description (max 2000 chars)
   - Category (dropdown)
   - Optional: Attach image/file
4. Check rate limit (last post > 4 hours ago?)
5. Submit → Post created anonymously
6. Redirect to concern detail page
7. See concern appear in feed

### Student Flow: Browse as Guest (Read-Only)

1. Click "Go to TownHall" on landing page
2. Browse concerns feed without authentication
3. Can use search, filters, sorting
4. Can view concern details and comments
5. **Restricted actions** (shows sign-in prompt):
   - Clicking "Post concern" → "Sign in to post"
   - Clicking upvote → "Sign in to vote"
   - Attempting to comment → "Sign in to comment"
6. Can switch to Sign In anytime from navbar

### Student Flow: Vote on Concern
4. Fill concern form:
   - Title (max 200 chars)
   - Description (max 2000 chars)
   - Category (dropdown)
   - Optional: Attach image/file
5. Check rate limit (last post > 4 hours ago?)
6. Submit → Post created anonymously
7. Redirect to concern detail page
8. See concern appear in feed

### Student Flow: Vote on Concern

1. Browse concerns feed
2. Click upvote arrow on concern
3. If not signed in → redirect to sign-in
4. If already voted → show "Already voted"
5. If not voted → vote count +1, button turns active
6. Concern re-ranks in feed based on new vote count

### Admin Flow: View Identity

1. Admin logs in with admin credentials
2. Navigate to admin portal (`/admin`)
3. View concerns list with "View Identity" button
4. Click "View Identity" on a concern
5. See: Author name, email, timestamp
6. Action logged in audit trail
7. Can contact student or update concern status

---

## 🎨 UI/UX Design Principles

### Visual Design
- **Color Scheme**:
  - Primary: #CC0033 (Brand Red)
  - Light Mode: #FFEDD2 background, #191919 text
  - Dark Mode: #1f1f1f background, #FFEDD2 text
- **Typography**: Poppins font family
- **Components**: Clean, minimal, professional

### Key Pages

1. **Landing Page** (`/`)
   - Hero section with tagline: "A reliable place for students to raise concerns together"
   - Feature highlights:
     - Verified student access
     - Clear and fair voting
     - One concern per student
   - **Two prominent CTAs**:
     - **Primary**: "Sign In" (Google OAuth)
     - **Secondary**: "Go to TownHall" (Browse without login)
   - Brief explanation of read-only vs authenticated access

2. **Concerns Feed** (`/concerns`)
   - Search bar at top
   - Filters: Category, Sort, Filter dropdowns
   - Concern cards with:
     - Issue number (#123)
     - Title
     - Category badge
     - Vote count + upvote button
     - Comment count
     - Status badge
     - Timestamp

3. **Concern Detail** (`/concerns/[id]`)
   - Full concern description
   - Voting interface
   - Comments section
   - Progress timeline (if admin updated)
   - Share button

4. **Post Concern** (`/concerns/new`)
   - Form with title, description, category
   - Character counters
   - Preview mode
   - Rate limit warning if applicable

5. **Admin Portal** (`/admin`)
   - Dashboard with stats
   - Concerns table with identity reveal
   - Status update interface
   - Analytics charts

---

## 🚀 Implementation Phases

### Phase 1: Foundation (Week 1-2)
- [ ] Setup Next.js project structure
- [ ] Configure TailwindCSS + shadcn/ui
- [ ] Setup Supabase/PostgreSQL database
- [ ] Design and implement Prisma schema
- [ ] Setup NextAuth with Google OAuth
- [ ] Implement domain whitelist validation
- [ ] Create basic layout and navigation

### Phase 2: Core Features (Week 3-4)
- [ ] Build concerns feed with search/filter/sort
- [ ] Implement concern posting with rate limiting
- [ ] Build voting system with Redis cache
- [ ] Create concern detail page
- [ ] Add comments functionality
- [ ] Implement real-time vote count updates

### Phase 3: Admin Portal (Week 5)
- [ ] Build admin dashboard
- [ ] Implement identity disclosure feature
- [ ] Add concern status management
- [ ] Create moderation tools
- [ ] Build analytics dashboard
- [ ] Implement audit logging

### Phase 4: Polish & Launch (Week 6)
- [ ] Add loading states and animations
- [ ] Implement error handling
- [ ] Setup monitoring and alerts
- [ ] Performance optimization
- [ ] Security audit
- [ ] User acceptance testing
- [ ] Deploy to production

---

## 📈 Success Metrics

1. **Engagement**:
   - Number of active students (weekly/monthly)
   - Concerns posted per week
   - Votes per concern (average)
   - Comments per concern (average)

2. **Response Quality**:
   - Average time to first admin response
   - Percentage of concerns resolved
   - Student satisfaction ratings

3. **Platform Health**:
   - Duplicate concern rate (should be low)
   - Spam/moderation rate
   - System uptime (target: 99.9%)
   - Page load time (target: <2s)

---

## 🔧 Configuration

### Environment Variables

```bash
# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_URL="https://townhall.rishihood.edu.in"
NEXTAUTH_SECRET="your-secret-key"

# Google OAuth
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
ALLOWED_EMAIL_DOMAINS="rishihood.edu.in,subdomain.rishihood.edu.in"

# Redis (Rate Limiting)
REDIS_URL="redis://..."

# Admin Emails (comma-separated)
ADMIN_EMAILS="admin1@rishihood.edu.in,admin2@rishihood.edu.in"

# File Upload
BLOB_READ_WRITE_TOKEN="..."
```

---

## 📝 Notes

- All student posts remain anonymous to other students
- Only admins with proper authentication can view real identities
- Rate limiting prevents spam while allowing legitimate use
- Voting system ensures most important concerns rise to top
- Search-first approach reduces duplicate concerns
- One concern per student encourages quality over quantity

---

## 🤝 Contributing

This is an internal college project. For questions or suggestions, contact the development team.

---

## 📄 License

Proprietary - Rishihood University
