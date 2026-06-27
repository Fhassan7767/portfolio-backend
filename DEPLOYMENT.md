# 🚀 Deployment Quick Reference

Deploy both backend and frontend to make your portfolio live on the internet!

---

## 📋 Pre-Deployment Checklist

- [ ] `.env` file configured with Supabase credentials
- [ ] Database schema created in Supabase
- [ ] Storage bucket created in Supabase
- [ ] Admin account registered
- [ ] Everything tested locally
- [ ] Backend runs without errors
- [ ] Frontend connects to backend

---

## 🖥️ BACKEND DEPLOYMENT

### Option 1: Railway.app (⭐ RECOMMENDED)

**Why?** Free tier, auto-deploys, easy environment variables

**Steps:**

1. Go to https://railway.app
2. Sign up with GitHub
3. Click "Start a New Project"
4. Select "Deploy from GitHub repo"
5. Connect your GitHub account
6. Select your portfolio-app repository
7. Railway auto-detects it's Node.js
8. Go to Variables tab
9. Add these variables:
   ```
   PORT=5000
   JWT_SECRET=your_secret_key
   SUPABASE_URL=your_supabase_url
   SUPABASE_KEY=your_supabase_key
   ADMIN_SECRET=your_admin_secret
   FRONTEND_URL=https://your-frontend.vercel.app
   ```
10. Click "Deploy"
11. Wait for ✅ status
12. Get your backend URL from Railway dashboard

**Get Backend URL:**
- Go to Deployments
- Copy the Domain (looks like: `https://portfolio-api-prod.up.railway.app`)

---

### Option 2: Render.com

**Why?** Also free tier, similar to Railway

**Steps:**

1. Go to https://render.com
2. Sign up
3. Click "New +" → "Web Service"
4. Connect GitHub repository
5. Set build command: `npm install`
6. Set start command: `npm start`
7. Add Environment Variables (same as Railway)
8. Deploy!

---

### Option 3: Heroku

**Warning:** Heroku no longer offers free tier, but it's quick

**Steps:**

```bash
# Install Heroku CLI
npm install -g heroku

# Login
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

---

### Option 4: AWS EC2

For production-grade deployment

**Steps:**

1. Create EC2 instance (Ubuntu 20.04)
2. SSH into instance
3. Install Node.js and npm
4. Clone your repo
5. Install dependencies: `npm install`
6. Create `.env` file
7. Install PM2: `npm install -g pm2`
8. Start with PM2: `pm2 start server.js`
9. Get Elastic IP
10. Configure domain DNS

---

## 🎨 FRONTEND DEPLOYMENT

### Option 1: Vercel (⭐ RECOMMENDED)

**Why?** Fastest, easiest, perfect for static sites

**Steps:**

1. Go to https://vercel.com
2. Sign up with GitHub
3. Click "Add New" → "Project"
4. Import your GitHub repository
5. Vercel auto-detects it's static
6. No build needed
7. Click "Deploy"
8. Wait for ✅ status
9. Get your URL: `https://your-portfolio.vercel.app`

**Update API URL:**
1. In your repository, edit `frontend.html`
2. Find: `const API_BASE = 'http://localhost:5000/api';`
3. Change to: `const API_BASE = 'https://your-backend-url.com/api';`
4. Commit and push
5. Vercel auto-deploys

---

### Option 2: Netlify

**Steps:**

1. Go to https://netlify.com
2. Sign up
3. Click "Add new site" → "Import an existing project"
4. Connect GitHub
5. Select your repo
6. Build settings:
   - Build command: (leave empty)
   - Publish directory: . (current directory)
7. Click "Deploy site"
8. Get your URL: `https://your-portfolio.netlify.app`

---

### Option 3: GitHub Pages

**Free but limited features**

**Steps:**

1. Create public GitHub repo
2. Upload `frontend.html`
3. Go to Settings → Pages
4. Select "Deploy from branch"
5. Choose main branch
6. Save
7. Get URL: `https://yourusername.github.io/portfolio`

**Issue:** No backend, won't work with API

---

### Option 4: Cloudflare Pages

**Steps:**

1. Go to https://pages.cloudflare.com
2. Connect GitHub
3. Select your repository
4. Build settings: (none needed)
5. Deploy
6. Get URL: `https://your-portfolio.pages.dev`

---

## ✅ FINAL SETUP

### Step 1: Update Frontend API URL

**frontend.html (around line 3500):**
```javascript
// BEFORE (local development):
const API_BASE = 'http://localhost:5000/api';

// AFTER (production):
const API_BASE = 'https://your-backend-url.com/api';
```

Replace `your-backend-url.com` with your actual backend URL from:
- Railway: `https://portfolio-api-prod.up.railway.app`
- Render: `https://portfolio-backend-xxxxx.onrender.com`
- Heroku: `https://your-app-name.herokuapp.com`
- AWS: Your domain

### Step 2: Commit & Push

```bash
git add frontend.html
git commit -m "Update API URL to production"
git push origin main
```

Frontend will auto-redeploy!

### Step 3: Test Live Site

1. Go to your Vercel/Netlify URL
2. Click "Login"
3. Use admin credentials
4. Add test content
5. Verify it appears
6. Refresh page
7. Data should persist!

---

## 🔗 DOMAIN NAMES (Optional)

### Buy Domain
- Namecheap: https://namecheap.com
- GoDaddy: https://godaddy.com
- Google Domains: https://domains.google

### Point Domain to Vercel
1. Buy domain
2. Go to Vercel project settings
3. Domains section
4. Add custom domain
5. Update domain DNS records (Vercel will show you how)
6. Wait 24 hours for propagation

### Point Domain to Netlify
1. Go to Netlify site settings
2. Domain management
3. Add custom domain
4. Update DNS records
5. Wait 24 hours

---

## 🔐 PRODUCTION SECURITY

### Update .env in Production

Change these secrets in your deployed backend:

```env
JWT_SECRET=your_super_secure_random_string_at_least_32_characters
ADMIN_SECRET=your_super_secure_admin_registration_secret
```

Generate random strings:
```bash
# On Mac/Linux:
openssl rand -base64 32

# Or use Node:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### CORS Configuration

In `server.js`, update allowed origins:
```javascript
app.use(cors({
  origin: [
    'https://your-frontend-domain.com',
    'https://your-portfolio.vercel.app'
  ],
  credentials: true
}));
```

### Enable HTTPS

All major platforms (Vercel, Netlify, Railway, Render) provide free HTTPS.
It's automatic! ✅

---

## 📊 MONITORING

### Check Backend Status

**Railway:**
1. Go to your project
2. Deployments tab
3. Check status (green = good)

**Render:**
1. Go to your service
2. Logs tab
3. Check for errors

**Heroku:**
```bash
heroku logs --tail
```

### Check Frontend Status

**Vercel:**
1. Go to your project
2. Deployments tab
3. Click latest deployment
4. View logs

**Netlify:**
1. Go to your site
2. Deploys tab
3. Click latest deploy
4. Check build logs

---

## 🐛 TROUBLESHOOTING DEPLOYMENT

### "API connection failed"

**Problem:** Frontend can't reach backend

**Solution:**
1. Check API_BASE URL is correct
2. Backend must be running
3. Backend URL should be public (not localhost!)
4. Check CORS configuration in server.js
5. Check Supabase credentials are correct

```javascript
// Test in browser console:
fetch('https://your-backend.com/api/profile')
  .then(r => r.json())
  .then(d => console.log(d))
```

### "Database connection error"

**Problem:** Backend can't reach Supabase

**Solution:**
1. Check SUPABASE_URL in environment variables
2. Check SUPABASE_KEY is correct (anon key, not service role)
3. Verify Supabase project is active
4. Check project is in the right region

### "File upload fails"

**Problem:** Can't upload to storage

**Solution:**
1. Check storage bucket named "portfolio" exists
2. Check bucket is marked as "public"
3. Check file size < 100MB
4. Check file type is allowed
5. Wait a moment for Supabase to process

### "Login doesn't work"

**Problem:** Can't login to admin

**Solution:**
1. Verify admin account exists
2. Double-check email and password
3. Check JWT_SECRET didn't change
4. Try registering a new admin again
5. Check browser localStorage is enabled

---

## 📈 SCALING

### As You Grow

1. **More Storage:** Supabase gives you plenty of free storage
2. **More Users:** Switch to paid Supabase tier
3. **Faster Backend:** Scale Railway/Render service
4. **Custom Domain:** Add your domain (Namecheap, etc.)
5. **Email Notifications:** Add Sendgrid or Mailgun
6. **Analytics:** Add Google Analytics

---

## 💰 COST ESTIMATE

### Free Tier Costs

| Service | Cost | Limits |
|---------|------|--------|
| Supabase | Free | 500MB storage, 1GB bandwidth |
| Vercel | Free | Unlimited projects |
| Railway | Free | $5/month credit (enough!) |
| Netlify | Free | 100GB bandwidth |
| **TOTAL** | **FREE** | Plenty for portfolio |

### When You Scale

| Service | Paid Tier | When Needed |
|---------|-----------|------------|
| Supabase | $25/mo | 1TB+ storage |
| Railway | Pay-as-you-go | Heavy traffic |
| Vercel | $20/mo | Advanced features |
| Netlify | $19/mo | Advanced features |

---

## ✨ FINAL CHECKLIST

Before sharing your portfolio:

- [ ] Backend deployed and running
- [ ] Frontend deployed and accessible
- [ ] API_BASE URL updated in frontend
- [ ] Can login with admin account
- [ ] Can upload files/images
- [ ] Uploaded content appears publicly
- [ ] Data persists after refresh
- [ ] Mobile responsive looks good
- [ ] No console errors (F12)
- [ ] HTTPS enabled (green lock)
- [ ] Domain pointing correctly (if custom domain)

---

## 🎉 YOU'RE LIVE!

Once deployed:

1. **Share your portfolio:**
   - LinkedIn: Your portfolio URL
   - Resume: Portfolio link
   - Email: "Check out my portfolio"
   - GitHub: Link in bio

2. **Keep it updated:**
   - Add new projects
   - Update experience
   - Upload certificates
   - Share achievements

3. **Monitor performance:**
   - Check logs weekly
   - Update content regularly
   - Test links work
   - Update contact info

---

## 📞 DEPLOYMENT SUPPORT

### Official Docs

- Railway: https://docs.railway.app
- Render: https://render.com/docs
- Vercel: https://vercel.com/docs
- Netlify: https://docs.netlify.com
- Supabase: https://supabase.com/docs

### If You're Stuck

1. Check the SETUP_GUIDE.md
2. Review this deployment guide
3. Check official documentation
4. Review browser console errors (F12)
5. Check backend logs

---

## 🚀 RECOMMENDED SETUP

For **fastest, easiest deployment:**

1. **Backend:** Railway.app (free tier)
2. **Frontend:** Vercel (free tier)
3. **Database:** Supabase (free tier)
4. **Domain:** Optional (can use Railway/Vercel subdomains)

**Total cost:** FREE (you're welcome!) 🎉

---

**Your portfolio is ready to be seen by the world!**
