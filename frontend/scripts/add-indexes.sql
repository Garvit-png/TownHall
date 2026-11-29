-- Add indexes for faster queries

-- Enable pg_trgm extension for text search (if not already enabled)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Concerns table indexes
CREATE INDEX IF NOT EXISTS idx_concerns_vote_count ON concerns(vote_count DESC);
CREATE INDEX IF NOT EXISTS idx_concerns_created_at ON concerns(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_concerns_comment_count ON concerns(comment_count DESC);
CREATE INDEX IF NOT EXISTS idx_concerns_status ON concerns(status);
CREATE INDEX IF NOT EXISTS idx_concerns_category ON concerns(category);
CREATE INDEX IF NOT EXISTS idx_concerns_title_trgm ON concerns USING gin(title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_concerns_description_trgm ON concerns USING gin(description gin_trgm_ops);

-- Comments table indexes
CREATE INDEX IF NOT EXISTS idx_comments_concern_id ON comments(concern_id);
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON comments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_user_email ON comments(user_email);

-- Votes table indexes
CREATE INDEX IF NOT EXISTS idx_votes_concern_user ON votes(concern_id, user_email);
CREATE INDEX IF NOT EXISTS idx_votes_user_email ON votes(user_email);

-- Users table indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
