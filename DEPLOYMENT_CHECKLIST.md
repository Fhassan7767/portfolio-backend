# ✅ Portfolio Deployment Checklist

## Phase 1: Preparation (Local)

### Setup Files
- [ ] Review all uploaded files (server.js, frontend.html, database-schema.sql)
- [ ] Create `.env` file locally with test values
- [ ] Test locally: `npm install && npm start`
- [ ] Test frontend at `http://localhost:5000`
- [ ] Verify API endpoints work

### Prepare for GitHub
- [ ] Create GitHub account (if not already)
- [ ] Create new repository named `portfolio`
- [ ] Create `.gitignore` file with `.env` entry
- [ ] Push code to GitHub main branch

---

## Phase 2: Backend Deployment (Render)

### Create Render Account
- [ ] Go to https://render.com
- [ ] Sign up with GitHub account
- [ ] Authorize Render to access GitHub

### Deploy Backend Service
- [ ] Click "New +" → "Web Service"
- [ ] Select your `portfolio` repository
- [ ] Set service name to `portfolio-api`
- [ ] Set environment to `Node`
- [ ] Set build command: `npm install`
- [ ] Set start command: `npm start`
- [ ] Select Free plan
- [ ] Click "Create Web Service"

### Add Environment Variables (in Render)
Add each variable by clicking "Add Environment Variable":

Basic Configuration:
- [ ] `PORT` = `5000`
- [ ] `NODE_ENV` = `production`

Frontend Connection:
- [ ] `FRONTEND_URL` = `https://[your-netlify-domain].netlify.app`
  - (You'll update this after creating Netlify site)

Security:
- [ ] `JWT_SECRET` = `[strong random string, min 32 chars]`
  - Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- [ ] `ADMIN_SECRET` = `[create your own secret]`

Supabase:
- [ ] `SUPABASE_URL` = `https://[your-project].supabase.co`
- [ ] `SUPABASE_KEY` = `[your anon public key]`

### Deploy Render Service
- [ ] Click "Create Web Service" to start deployment
- [ ] Wait 3-5 minutes for deployment to complete
- [ ] Check logs to ensure no errors
- [ ] Service status should show "Live"
- [ ] **Copy your backend URL**: `https://portfolio-api-xxxxx.onrender.com`

---

## Phase 3: Frontend Setup

### Update Frontend HTML
- [ ] Open `frontend.html` in editor
- [ ] Find line: `const API_URL = 'http://localhost:5000'`
- [ ] Replace with your Render URL: `const API_URL = 'https://portfolio-api-xxxxx.onrender.com'`
- [ ] Save file
- [ ] Commit and push to GitHub:
  ```bash
  git add frontend.html
  git commit -m "Update API URL for production"
  git push
  ```

### Update Render Environment (if needed)
- [ ] Go back to Render
- [ ] Update `FRONTEND_URL` if you now know your Netlify domain
- [ ] Click "Manual Deploy" to apply changes

---

## Phase 4: Database Setup (Supabase)

### Create Supabase Account
- [ ] Go to https://supabase.com
- [ ] Sign up with email or GitHub
- [ ] Create new organization
- [ ] Create new project (choose free tier)
- [ ] Select region closest to you
- [ ] Wait for project to initialize

### Get Supabase Credentials
- [ ] Go to Project Settings → API
- [ ] Copy "Project URL" → save as `SUPABASE_URL`
- [ ] Copy "Anon Key" → save as `SUPABASE_KEY`
- [ ] Add these to Render environment variables (Phase 2 above)

### Setup Database Schema
- [ ] Go to Supabase → SQL Editor
- [ ] Click "New Query"
- [ ] Copy entire contents of `database-schema.sql`
- [ ] Paste into SQL editor
- [ ] Click "Run"
- [ ] Wait for success message
- [ ] Verify tables created in "Tables" view:
  - [ ] admins
  - [ ] profile
  - [ ] cv
  - [ ] experience
  - [ ] projects
  - [ ] certificates
  - [ ] publications
  - [ ] awards
  - [ ] cad_models
  - [ ] settings

### Setup Storage Bucket
- [ ] Go to Supabase → Storage
- [ ] Click "Create Bucket"
- [ ] Name: `portfolio`
- [ ] **Uncheck** "Make it private" (must be PUBLIC)
- [ ] Click "Create"
- [ ] Verify bucket is in list

---

## Phase 5: Frontend Deployment (Netlify)

### Create Netlify Account
- [ ] Go to https://netlify.com
- [ ] Click "Sign up" → "GitHub"
- [ ] Authorize Netlify to access GitHub

### Deploy Frontend
- [ ] Click "Add new site" → "Import an existing project"
- [ ] Select your `portfolio` GitHub repository
- [ ] Configure build settings:
  - Build command: (leave empty)
  - Publish directory: (leave empty)
- [ ] Click "Deploy site"
- [ ] Wait for deployment to complete
- [ ] Check status shows "Published"
- [ ] **Copy your frontend URL**: `https://[custom-name].netlify.app`

### Update Render FRONTEND_URL
Now that you have your Netlify domain:
- [ ] Go back to Render
- [ ] Click on your `portfolio-api` service
- [ ] Go to Environment tab
- [ ] Edit `FRONTEND_URL` value: `https://[custom-name].netlify.app`
- [ ] Click "Manual Deploy" to apply changes

### Customize Netlify Domain (Optional)
- [ ] In Netlify dashboard, go to Site Settings
- [ ] Domain management → Click "Options"
- [ ] Change domain name to something memorable
- [ ] Verify new URL works

---

## Phase 6: Testing & Verification

### Test Backend
- [ ] Visit: `https://portfolio-api-xxxxx.onrender.com/api/profile`
- [ ] Should return JSON (even if empty)
- [ ] Check backend logs for no errors

### Test Frontend
- [ ] Visit your Netlify domain: `https://[name].netlify.app`
- [ ] Page should load completely
- [ ] All sections should display:
  - [ ] Hero/header
  - [ ] Profile section
  - [ ] Experience section
  - [ ] Projects section
  - [ ] CV section
  - [ ] Other sections

### Test API Connection
- [ ] Open browser DevTools (F12)
- [ ] Go to Network tab
- [ ] Refresh page
- [ ] Look for network requests to backend
- [ ] Should show successful responses (200 status)
- [ ] Check Console tab for no errors

### Test Admin Features (Optional)
- [ ] Register admin account via API:
  ```bash
  curl -X POST https://portfolio-api-xxxxx.onrender.com/api/auth/register \
    -H "Content-Type: application/json" \
    -d '{
      "email": "admin@yourname.com",
      "password": "securepassword",
      "adminSecret": "your_admin_secret"
    }'
  ```
- [ ] Try logging in via admin panel (if available)
- [ ] Verify token is stored in localStorage

### Test File Upload (Optional)
- [ ] Try uploading a CV or image via admin panel
- [ ] Verify file appears in Supabase Storage
- [ ] Verify file URL is accessible

---

## Phase 7: Final Configuration

### Security Review
- [ ] ✅ Never committed `.env` file to GitHub
- [ ] ✅ All secrets are strong and unique
- [ ] ✅ JWT_SECRET is at least 32 characters
- [ ] ✅ ADMIN_SECRET is not default value
- [ ] ✅ Supabase bucket is PUBLIC (for read access)
- [ ] ✅ Database has RLS policies enabled

### Custom Domain (Optional)
- [ ] Purchase domain (GoDaddy, Namecheap, etc.)
- [ ] In Netlify, add custom domain
- [ ] Update DNS settings to point to Netlify
- [ ] Update `FRONTEND_URL` in Render if changed
- [ ] Test custom domain works

### Performance (Optional)
- [ ] Enable caching in Netlify
- [ ] Enable CDN in Render
- [ ] Monitor database performance in Supabase

---

## Phase 8: Go Live! 🎉

### Before Announcement
- [ ] Test everything one more time
- [ ] Check for broken links
- [ ] Verify images load
- [ ] Test on mobile device
- [ ] Check performance in DevTools Lighthouse

### Sharing Your Portfolio
- [ ] **Main Link**: Share your Netlify URL
  - Example: `https://fatima-portfolio.netlify.app`
- [ ] Add to:
  - [ ] LinkedIn
  - [ ] Resume/CV
  - [ ] GitHub profile
  - [ ] Email signature
  - [ ] Portfolio platforms (Behance, Dribbble, etc.)

### Monitoring
- [ ] Check Render logs weekly for errors
- [ ] Monitor Supabase usage (Database tab)
- [ ] Update portfolio content regularly
- [ ] Backup data periodically

---

## Maintenance Checklist (Monthly)

- [ ] Check backend logs for errors
- [ ] Update npm dependencies: `npm audit fix`
- [ ] Verify Supabase storage usage
- [ ] Test admin functions
- [ ] Backup database data
- [ ] Update portfolio content
- [ ] Check domain renewal status

---

## URLs & Credentials (Save These Somewhere Secure)

```
Frontend URL: https://[your-domain].netlify.app
Backend URL: https://portfolio-api-xxxxx.onrender.com
Supabase Project: https://supabase.com/
Admin Email: [your email]
Portfolio Dashboard: https://[your-domain].netlify.app/admin

IMPORTANT: Store JWT_SECRET and ADMIN_SECRET in a secure location
```

---

## Troubleshooting Quick Links

If something doesn't work:
1. Check "TROUBLESHOOTING.md" file
2. Review backend logs in Render dashboard
3. Check Supabase status page
4. Clear browser cache and refresh
5. Restart backend (Manual Deploy in Render)

---

## Success Indicators ✅

- [x] Backend is deployed and running
- [x] Frontend is deployed and accessible
- [x] Database tables are created
- [x] Storage bucket is public
- [x] Portfolio loads without errors
- [x] API endpoints respond correctly
- [x] Images/files upload and display
- [x] Domain is customized (optional)
- [x] Portfolio is shareable link ready

**🎉 You're done! Your portfolio is now public!**

Next step: Share your portfolio link! 🚀
