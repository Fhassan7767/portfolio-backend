-- ============================================================
-- PORTFOLIO DATABASE SCHEMA
-- Run this in Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ADMINS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index on email for faster lookups
CREATE INDEX idx_admins_email ON admins(email);

-- ============================================================
-- PROFILE TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS profile (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255),
  title VARCHAR(255),
  bio TEXT,
  email VARCHAR(255),
  phone VARCHAR(20),
  location VARCHAR(255),
  profile_image_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- CV TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS cv (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  summary TEXT,
  skills TEXT[] DEFAULT ARRAY[]::TEXT[],
  download_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- EXPERIENCE TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS experience (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  company VARCHAR(255) NOT NULL,
  duration VARCHAR(100),
  description TEXT,
  start_date DATE,
  end_date DATE,
  document_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index on company for faster lookups
CREATE INDEX idx_experience_company ON experience(company);
CREATE INDEX idx_experience_start_date ON experience(start_date DESC);

-- ============================================================
-- PROJECTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  technologies TEXT[] DEFAULT ARRAY[]::TEXT[],
  live_url TEXT,
  repo_url TEXT,
  thumbnail_url TEXT,
  files JSONB DEFAULT '[]'::JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index on title for searching
CREATE INDEX idx_projects_title ON projects(title);

-- ============================================================
-- CERTIFICATES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  issuer VARCHAR(255),
  date DATE,
  certificate_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index on date for sorting
CREATE INDEX idx_certificates_date ON certificates(date DESC);

-- ============================================================
-- PUBLICATIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS publications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  journal VARCHAR(255),
  date DATE,
  url TEXT,
  file_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index on date for sorting
CREATE INDEX idx_publications_date ON publications(date DESC);

-- ============================================================
-- AWARDS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS awards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  issuer VARCHAR(255),
  date DATE,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index on date for sorting
CREATE INDEX idx_awards_date ON awards(date DESC);

-- ============================================================
-- CAD MODELS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS cad_models (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  model_url TEXT NOT NULL,
  thumbnail_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- SETTINGS TABLE (for future use)
-- ============================================================
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  portfolio_title VARCHAR(255),
  portfolio_description TEXT,
  theme VARCHAR(50),
  enable_cv_download BOOLEAN DEFAULT TRUE,
  enable_contact_form BOOLEAN DEFAULT TRUE,
  social_links JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE cv ENABLE ROW LEVEL SECURITY;
ALTER TABLE experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE awards ENABLE ROW LEVEL SECURITY;
ALTER TABLE cad_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Allow public (anonymous) READ access to portfolio data
CREATE POLICY "Allow public read" ON profile
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public read" ON cv
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public read" ON experience
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public read" ON projects
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public read" ON certificates
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public read" ON publications
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public read" ON awards
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public read" ON cad_models
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public read" ON settings
  FOR SELECT
  USING (true);

-- For admin tables, you'll handle authorization at the API level with JWT tokens
-- No RLS policies needed since these are accessed only through authenticated API calls

-- ============================================================
-- INITIAL SETTINGS INSERT
-- ============================================================
INSERT INTO settings (portfolio_title, portfolio_description)
VALUES (
  'Fatima Hassan | Mechatronics Engineer Portfolio',
  'Professional portfolio showcasing projects, experience, and achievements'
)
ON CONFLICT DO NOTHING;

-- ============================================================
-- HELPFUL QUERIES
-- ============================================================

-- Count all data
-- SELECT 
--   (SELECT COUNT(*) FROM experience) as experience_count,
--   (SELECT COUNT(*) FROM projects) as projects_count,
--   (SELECT COUNT(*) FROM certificates) as certificates_count,
--   (SELECT COUNT(*) FROM publications) as publications_count,
--   (SELECT COUNT(*) FROM awards) as awards_count,
--   (SELECT COUNT(*) FROM cad_models) as cad_models_count;

-- Check profile
-- SELECT * FROM profile LIMIT 1;

-- Check CV
-- SELECT * FROM cv LIMIT 1;