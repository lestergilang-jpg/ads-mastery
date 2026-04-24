-- Add user_limit to vouchers
ALTER TABLE vouchers ADD COLUMN IF NOT EXISTS user_limit INTEGER NOT NULL DEFAULT 1;

-- Create voucher_courses for many-to-many relationship
CREATE TABLE IF NOT EXISTS voucher_courses (
  id         SERIAL PRIMARY KEY,
  voucher_id INTEGER NOT NULL REFERENCES vouchers(id) ON DELETE CASCADE,
  course_id  INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  UNIQUE(voucher_id, course_id)
);

-- Update voucher_usage to allow multiple uses if user_limit > 1
-- Currently voucher_usage has UNIQUE(voucher_id, user_id), let's check if we should keep it.
-- If user_limit > 1, we should probably remove the unique constraint or track count.
-- But the requirement says "user_limit (default 1)". 
-- If we want to support > 1, we should remove the unique constraint.
ALTER TABLE voucher_usage DROP CONSTRAINT IF EXISTS voucher_usage_voucher_id_user_id_key;
