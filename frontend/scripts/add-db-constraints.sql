-- Add CHECK constraints for extra database-level validation
-- This is defense-in-depth (API already validates, but DB level is extra safety)

-- Status constraint
ALTER TABLE concerns 
  DROP CONSTRAINT IF EXISTS concerns_status_check;

ALTER TABLE concerns 
  ADD CONSTRAINT concerns_status_check 
  CHECK (status IN ('OPEN', 'UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'));

-- Category constraint
ALTER TABLE concerns 
  DROP CONSTRAINT IF EXISTS concerns_category_check;

ALTER TABLE concerns 
  ADD CONSTRAINT concerns_category_check 
  CHECK (category IN ('ADMINISTRATION', 'INFRASTRUCTURE', 'ACADEMICS', 'HOSTEL', 'FOOD', 'TRANSPORT', 'LIBRARY', 'SPORTS', 'EVENTS', 'OTHER'));

-- Title length constraint
ALTER TABLE concerns 
  DROP CONSTRAINT IF EXISTS concerns_title_length;

ALTER TABLE concerns 
  ADD CONSTRAINT concerns_title_length 
  CHECK (length(title) >= 10 AND length(title) <= 200);

-- Description length constraint
ALTER TABLE concerns 
  DROP CONSTRAINT IF EXISTS concerns_description_length;

ALTER TABLE concerns 
  ADD CONSTRAINT concerns_description_length 
  CHECK (length(description) >= 20 AND length(description) <= 2000);

-- Comments content length constraint
ALTER TABLE comments 
  DROP CONSTRAINT IF EXISTS comments_content_length;

ALTER TABLE comments 
  ADD CONSTRAINT comments_content_length 
  CHECK (length(content) >= 1 AND length(content) <= 500);

-- Vote count should never be negative
ALTER TABLE concerns 
  DROP CONSTRAINT IF EXISTS concerns_vote_count_positive;

ALTER TABLE concerns 
  ADD CONSTRAINT concerns_vote_count_positive 
  CHECK (vote_count >= 0);

-- Comment count should never be negative
ALTER TABLE concerns 
  DROP CONSTRAINT IF EXISTS concerns_comment_count_positive;

ALTER TABLE concerns 
  ADD CONSTRAINT concerns_comment_count_positive 
  CHECK (comment_count >= 0);

SELECT 'All database constraints added successfully!' as status;
