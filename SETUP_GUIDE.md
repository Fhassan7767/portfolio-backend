# 🎯 Portfolio Application - Complete Setup Guide

## Overview

This is a **full-stack portfolio application** with:
- ✅ Persistent database (PostgreSQL via Supabase)
- ✅ Cloud file storage (Supabase Storage)
- ✅ Admin authentication & login
- ✅ Separate admin (editor) and public (viewer) interfaces
- ✅ CRUD operations for all content
- ✅ Role-based access control (RBAC)

## Architecture

```
Frontend (HTML/CSS/JS) → Backend API (Express.js) → Supabase (Database + Storage)
```

---

## Part 1: Supabase Setup (Database & Storage)

### Step 1: Create Supabase Account
1. Go to **https://supabase.com**
2. Click **"Start your project"**
3. Sign up with email or GitHub
4. Create a new organization
5. Create a new project (choose region closest to you)

### Step 2: Set Up Database
1. Once project is created, go to **SQL Editor**
2. Copy all SQL from `database-schema.sql`
3. Paste into the SQL editor
4. Click **"Run"** to create all tables

### Step 3: Configure Storage Bucket
1. Go to **Storage** in the left sidebar
2. Click **"New bucket"**
3. Name it: **`portfolio`**
4. Make it **public** (check "Make it public")
5. Create bucket

### Step 4: Get API Keys
1. Go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (SUPABASE_URL)
   - **anon public key** (SUPABASE_KEY)
3. Keep these safe!

---

## Part 2: Backend Setup (Node.js Server)

### Step 1: Install Node.js
- Download from **https://nodejs.org/** (LTS version)
- Install it

### Step 2: Set Up Backend Directory
```bash
# Create a folder for your project
mkdir portfolio-app
cd portfolio-app

# Copy the provided files:
# - server.js
# - package.json
# - database-schema.sql
# - .env.example
```

### Step 3: Install Dependencies
```bash
npm install
```

### Step 4: Configure Environment Variables
1. Copy `.env.example` to `.env`
```bash
cp .env.example .env
```

2. Edit `.env` with your values:
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
ADMIN_SECRET=your_admin_secret_change_this

SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_supabase_anon_key
```

### Step 5: Register First Admin Account
```bash
# Use curl or Postman to register:
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "yourpassword123",
    "adminSecret": "your_admin_secret_change_this"
  }'
```

Or use Postman:
- **Method:** POST
- **URL:** `http://localhost:5000/api/auth/register`
- **Body (JSON):**
```json
{
  "email": "admin@example.com",
  "password": "yourpassword123",
  "adminSecret": "your_admin_secret_change_this"
}
```

### Step 6: Start the Server
```bash
npm start
```

Expected output:
```
✅ Portfolio API Server running on port 5000
📦 Database: Supabase
🔐 Authentication: JWT
```

---

## Part 3: Frontend Setup

### Step 1: Update Frontend Configuration
Open `frontend.html` and find this line (around line 3500):
```javascript
const API_BASE = 'http://localhost:5000/api';
```

Change it based on your deployment:
- **Local development:** `http://localhost:5000/api`
- **Production:** `https://your-backend-domain.com/api`

### Step 2: Serve Frontend
Choose one of these options:

**Option A: Python (Simple)**
```bash
python -m http.server 3000
# Or Python 3:
python3 -m http.server 3000
```

**Option B: Node.js (Express)**
```bash
npm install -g http-server
http-server frontend.html -p 3000
```

**Option C: VS Code Live Server**
- Install "Live Server" extension
- Right-click `frontend.html` → "Open with Live Server"

### Step 3: Access the Application
- Open browser to **http://localhost:3000**
- You should see the portfolio website!

---

## Testing the Application

### 1. Test Public View
- Open website
- View all sections (no login required)
- See that all your data loads from database

### 2. Test Admin Login
- Click **"Login"** button in header
- Use credentials:
  - Email: `admin@example.com`
  - Password: `yourpassword123`
- You should see admin panel (settings icon) bottom-right

### 3. Test Admin Functions
- Click admin settings icon (bottom-right)
- Try adding:
  - Profile information
  - CV/Resume
  - Experience record
  - Project
  - Certificate
  - Publication
  - Award
- Upload images and files
- Verify they appear in public view
- Edit and delete items
- Refresh page - data should persist!

---

## API Endpoints Reference

### Authentication
- `POST /api/auth/register` - Register admin
- `POST /api/auth/login` - Admin login
- `POST /api/auth/verify` - Verify token

### Profile
- `GET /api/profile` - Get profile (public)
- `POST /api/profile` - Update profile (admin only)

### CV
- `GET /api/cv` - Get CV (public)
- `POST /api/cv` - Update CV (admin only)

### Experience
- `GET /api/experience` - Get all (public)
- `POST /api/experience` - Create (admin only)
- `PUT /api/experience/:id` - Update (admin only)
- `DELETE /api/experience/:id` - Delete (admin only)

### Projects
- `GET /api/projects` - Get all (public)
- `POST /api/projects` - Create (admin only)
- `PUT /api/projects/:id` - Update (admin only)
- `DELETE /api/projects/:id` - Delete (admin only)

### Certificates
- `GET /api/certificates` - Get all (public)
- `POST /api/certificates` - Create (admin only)
- `PUT /api/certificates/:id` - Update (admin only)
- `DELETE /api/certificates/:id` - Delete (admin only)

### Publications
- `GET /api/publications` - Get all (public)
- `POST /api/publications` - Create (admin only)
- `PUT /api/publications/:id` - Update (admin only)
- `DELETE /api/publications/:id` - Delete (admin only)

### Awards
- `GET /api/awards` - Get all (public)
- `POST /api/awards` - Create (admin only)
- `PUT /api/awards/:id` - Update (admin only)
- `DELETE /api/awards/:id` - Delete (admin only)

### CAD Models
- `GET /api/cad` - Get all (public)
- `POST /api/cad` - Create (admin only)
- `DELETE /api/cad/:id` - Delete (admin only)

---

## Deployment Guide

### Deploy Backend to Heroku (Free Alternative: Railway/Render)

#### Using Railway (Recommended - Free tier available)
1. Go to **https://railway.app**
2. Sign up with GitHub
3. Create new project
4. Connect your GitHub repository
5. Railway auto-detects Node.js
6. Set environment variables in dashboard
7. Deploy automatically!

#### Using Render (Also Free)
1. Go to **https://render.com**
2. Create new Web Service
3. Connect GitHub repo
4. Set environment variables
5. Deploy

#### Using Heroku
```bash
# Install Heroku CLI
npm install -g heroku

# Login to Heroku
heroku login

# Create app
heroku create your-app-name

# Set environment variables
heroku config:set JWT_SECRET=your_secret
heroku config:set SUPABASE_URL=your_url
heroku config:set SUPABASE_KEY=your_key
heroku config:set ADMIN_SECRET=your_secret

# Deploy
git push heroku main
```

### Deploy Frontend to Vercel/Netlify

#### Using Vercel (Recommended)
1. Go to **https://vercel.com**
2. Sign up with GitHub
3. Import your project
4. No build needed (static files)
5. Deploy!
6. Update `API_BASE` to your backend URL

#### Using Netlify
1. Go to **https://netlify.com**
2. Drag and drop `frontend.html`
3. Or connect GitHub repository
4. Deploy!

---

## Troubleshooting

### Issue: "Cannot reach API"
**Solution:** 
- Check backend is running: `http://localhost:5000/api/profile`
- Check CORS in server.js allows your frontend origin
- Check firewall/network settings

### Issue: "Database connection failed"
**Solution:**
- Verify SUPABASE_URL and SUPABASE_KEY are correct
- Check Supabase project is active
- Verify tables were created with SQL script

### Issue: "File upload fails"
**Solution:**
- Check storage bucket exists and is public
- Verify file size < 100MB
- Check file type is allowed (see server.js fileFilter)

### Issue: "Login doesn't work"
**Solution:**
- Verify admin was registered successfully
- Check email and password are correct
- Verify JWT_SECRET in .env
- Check browser console for errors

### Issue: "Data not persisting"
**Solution:**
- This is solved! Previously used localStorage, now using database
- Verify database tables exist
- Check Supabase connection

---

## Security Best Practices

1. **Change JWT_SECRET and ADMIN_SECRET in production**
2. **Use HTTPS in production**
3. **Enable Supabase Auth** (optional extra layer)
4. **Add rate limiting** to API
5. **Use environment variables** (never hardcode secrets)
6. **Enable CORS** only for your domain
7. **Regularly backup database**

---

## Adding More Features

### Add Email Notifications
```javascript
// Install nodemailer
npm install nodemailer

// Send emails on profile updates
const nodemailer = require('nodemailer');
```

### Add Contact Form
```javascript
// Add endpoint in server.js
app.post('/api/contact', async (req, res) => {
  // Save to database
  // Send email notification
});
```

### Add Search/Filter
```javascript
// Add query parameters to GET endpoints
app.get('/api/projects', async (req, res) => {
  const { search, tech } = req.query;
  // Filter results
});
```

### Add Comments/Reviews
```javascript
// Create new table in Supabase
CREATE TABLE reviews (
  id UUID PRIMARY KEY,
  message TEXT,
  email VARCHAR(255),
  created_at TIMESTAMP
);
```

---

## Quick Reference

### File Structure
```
portfolio-app/
├── server.js                 # Express backend
├── package.json             # Node dependencies
├── .env                     # Environment config (keep private!)
├── .env.example             # Template
├── database-schema.sql      # Database setup script
├── frontend.html            # HTML/CSS/JS frontend
└── README.md               # This file
```

### Key Variables
- `API_BASE`: Backend API URL
- `currentUser`: Current logged-in user
- `currentToken`: JWT authentication token

### Storage Keys (localStorage)
- `token`: JWT token for authentication
- `user`: Logged-in user data

---

## Support & Help

### Check Logs
**Backend:**
```bash
# See console output
npm start
```

**Frontend:**
- Press `F12` to open Developer Tools
- Go to Console tab
- Look for errors

### Common Commands
```bash
# Install dependencies
npm install

# Start server
npm start

# Development mode with auto-reload
npm run dev

# Stop server
Ctrl + C
```

### Reset Everything
```bash
# Delete .env and re-create
rm .env
cp .env.example .env

# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

---

## Features Checklist

- ✅ Persistent database (PostgreSQL)
- ✅ Cloud file storage (Supabase)
- ✅ Admin authentication
- ✅ Separate admin/public views
- ✅ CRUD operations
- ✅ Role-based access control
- ✅ JWT tokens
- ✅ File uploads
- ✅ Responsive design
- ✅ Toast notifications
- ✅ Error handling

---

## Next Steps

1. **Complete setup** following this guide
2. **Test locally** (http://localhost:3000)
3. **Add your content** via admin panel
4. **Deploy backend** (Railway/Render/Heroku)
5. **Deploy frontend** (Vercel/Netlify)
6. **Update API_BASE** to production URL
7. **Share portfolio** with world!

---

**Built with ❤️ for Fatima Hassan**

Questions? Check the troubleshooting section or review the code comments!
