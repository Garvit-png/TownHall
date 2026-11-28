-- Verify and create database indexes for performance
-- Run this once in production database

-- Check existing indexes
SELECT 
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
AND tablename IN ('concerns', 'votes', 'users', 'comments')
ORDER BY tablename, indexname;

-- Create missing indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_concerns_vote_count ON concerns(vote_count DESC);
CREATE INDEX IF NOT EXISTS idx_concerns_created_at ON concerns(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_concerns_category ON concerns(category);
CREATE INDEX IF NOT EXISTS idx_concerns_status ON concerns(status);
CREATE INDEX IF NOT EXISTS idx_concerns_author_email ON concerns(author_email);

CREATE INDEX IF NOT EXISTS idx_votes_concern_id ON votes(concern_id);
CREATE INDEX IF NOT EXISTS idx_votes_user_email ON votes(user_email);
CREATE INDEX IF NOT EXISTS idx_votes_created_at ON votes(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_concerns_status_created ON concerns(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_concerns_category_votes ON concerns(category, vote_count DESC);

-- Verify indexes were created
SELECT 
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
AND tablename IN ('concerns', 'votes', 'users')
ORDER BY tablename, indexname;
