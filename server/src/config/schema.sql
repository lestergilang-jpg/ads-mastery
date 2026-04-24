-- =========================================================
-- Shopee Ads Mastery - PostgreSQL Schema
-- Run this file once to initialize the database
-- =========================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- --------------------------------------------------------
-- TABLE: users
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id              SERIAL PRIMARY KEY,
  name            VARCHAR(150) NOT NULL,
  email           VARCHAR(255) NOT NULL UNIQUE,
  password        VARCHAR(255),
  whatsapp_number VARCHAR(20),
  role            VARCHAR(20)  NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  is_active       BOOLEAN      NOT NULL DEFAULT FALSE,
  is_verified     BOOLEAN      NOT NULL DEFAULT FALSE,
  -- Discord
  discord_id              VARCHAR(50),
  discord_username        VARCHAR(100),
  avatar_url              TEXT,
  -- Security tokens
  verification_token      VARCHAR(255),
  reset_password_token    VARCHAR(255),
  reset_password_expires  TIMESTAMP,
  -- Email change OTP
  email_change_otp        VARCHAR(10),
  email_change_otp_expires TIMESTAMP,
  new_email_pending       VARCHAR(255),
  created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- TABLE: courses
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS courses (
  id             SERIAL PRIMARY KEY,
  title          VARCHAR(255) NOT NULL,
  description    TEXT,
  thumbnail      TEXT,
  price          DECIMAL(12,2) NOT NULL DEFAULT 0,
  original_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- TABLE: lessons
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS lessons (
  id           SERIAL PRIMARY KEY,
  course_id    INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title        VARCHAR(255) NOT NULL,
  description  TEXT,
  video_url    TEXT,        -- YouTube video ID (e.g. "dQw4w9WgXcQ")
  duration     INTEGER DEFAULT 0,  -- in seconds
  order_index  INTEGER NOT NULL DEFAULT 0,
  is_preview   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMP NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- TABLE: user_courses (Access mapping)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_courses (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id  INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  status     VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired')),
  granted_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, course_id)
);

-- --------------------------------------------------------
-- TABLE: transactions
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS transactions (
  id          VARCHAR(100) PRIMARY KEY,  -- Midtrans order_id
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id   INTEGER NOT NULL REFERENCES courses(id),
  amount      DECIMAL(12,2) NOT NULL,
  status      VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed', 'expired')),
  snap_token  TEXT,
  snap_redirect_url TEXT,
  voucher_id  INTEGER,
  discount_amount DECIMAL(12,2) DEFAULT 0,
  payment_type VARCHAR(50),
  paid_at     TIMESTAMP,
  created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- TABLE: testimonials
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS testimonials (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating     INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  content    TEXT NOT NULL,
  occupation VARCHAR(150),
  is_public  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE(user_id)  -- Satu user hanya bisa submit satu testimoni
);

-- --------------------------------------------------------
-- TABLE: settings (CMS Dynamic - Landing Page)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
  key        VARCHAR(100) PRIMARY KEY,
  value      JSONB NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- TABLE: vouchers
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS vouchers (
  id          SERIAL PRIMARY KEY,
  code        VARCHAR(50) NOT NULL UNIQUE,
  type        VARCHAR(20) NOT NULL CHECK (type IN ('fixed', 'percentage')),
  value       DECIMAL(12,2) NOT NULL,
  usage_limit INTEGER NOT NULL DEFAULT 1,
  used_count  INTEGER NOT NULL DEFAULT 0,
  expiry_date TIMESTAMP,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- TABLE: voucher_usage
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS voucher_usage (
  id         SERIAL PRIMARY KEY,
  voucher_id INTEGER NOT NULL REFERENCES vouchers(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_id   VARCHAR(100) NOT NULL REFERENCES transactions(id),
  used_at    TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE(voucher_id, user_id)
);

-- --------------------------------------------------------
-- INDEXES for performance
-- --------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_users_email            ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_verification_token ON users(verification_token);
CREATE INDEX IF NOT EXISTS idx_users_reset_token      ON users(reset_password_token);
CREATE INDEX IF NOT EXISTS idx_lessons_course_id      ON lessons(course_id);
CREATE INDEX IF NOT EXISTS idx_lessons_order          ON lessons(course_id, order_index);
CREATE INDEX IF NOT EXISTS idx_user_courses_user      ON user_courses(user_id);
CREATE INDEX IF NOT EXISTS idx_user_courses_course    ON user_courses(course_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user      ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status    ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_testimonials_public    ON testimonials(is_public);

-- =========================================================
-- END OF SCHEMA
-- =========================================================
