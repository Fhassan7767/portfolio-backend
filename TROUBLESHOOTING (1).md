# 🔧 Deployment Troubleshooting Guide

## Problem 1: "ERR_CONNECTION_REFUSED" or "Cannot connect to backend"

### Cause
Frontend cannot reach backend API server.

### Solutions

**Check 1: Backend URL in HTML**
```javascript
// In frontend.html, verify:
const API_URL = 'https://portfolio-api-xxxxx.onrender.com';

// NOT:
const API_URL = 'http://localhost:5000';  // ❌ Wrong for production
```

**Check 2: Backend is Running**
- Go to your Render/Railway/Heroku dashboard
- Check if service shows "Live" or "Running"
- If not, click "Manual Deploy" to restart

**Check 3: Backend Build Logs**
- In Render, click on your service
- Go to "Logs" tab
- Check for errors during build
- Common error: Missing dependencies → Run `npm install` locally and commit package-lock.json

**Check 4: CORS Configuration**
The backend must allow your frontend URL. Check in `server.js`:
```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));
```

Verify `FRONTEND_URL` environment variable is set correctly:
```
FRONTEND_URL=https://your-frontend-url.netlify.app  // ✅ Correct
FRONTEND_URL=http://localhost:3000                  // ❌ Wrong for production
```

---

## Problem 2: "Images not loading" or "Files upload fails"

### Cause
Supabase storage is not configured correctly or not public.

### Solutions

**Check 1: Storage Bucket is Public**
1. Go to Supabase → Storage
2. Click on `portfolio` bucket
3. Click settings gear icon
4. Ensure it says "Public bucket"
5. If private, click edit → uncheck "Make it private"

**Check 2: Bucket Name is Correct**
In `server.js`, the bucket name must be `portfolio`:
```javascript
await supabase.storage
  .from('portfolio')  // ✅ Must match bucket name
  .upload(filename, buffer);
```

**Check 3: SUPABASE_KEY Has Storage Permissions**
1. Go to Supabase → Settings → API
2. Use "anon public" key (not service_role)
3. Copy exact value to `SUPABASE_KEY` in backend

**Check 4: Storage Upload Succeeds in Logs**
- Upload a test file
- Check Render backend logs for errors
- Look for "Image upload error" or "File upload error"

---

## Problem 3: "Login doesn't work" or "Admin authentication fails"

### Cause
JWT configuration or database issue.

### Solutions

**Check 1: JWT_SECRET is Set**
In your Render/Railway environment:
```
JWT_SECRET=your_secret_min_32_chars
```

**Check 2: ADMIN_SECRET for Registration**
To register first admin:
```bash
curl -X POST https://your-backend.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "securepassword",
    "adminSecret": "your_admin_secret"
  }'
```

**Check 3: Check Admins Table**
1. Go to Supabase SQL Editor
2. Run: `SELECT * FROM admins;`
3. Should show your admin user

**Check 4: Token Validation**
In browser console, after login:
```javascript
// Check if token is stored
console.log(localStorage.getItem('token'));

// Should see something like: 
// eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Problem 4: "Backend keeps going to sleep" (Render Free Tier)

### Cause
Render free tier suspends service after 15 minutes of inactivity.

### Solutions

**Option 1: Upgrade to Paid**
- In Render dashboard, go to Plan tab
- Upgrade to Starter ($7/month)
- Service stays online 24/7

**Option 2: Use Monitoring Service**
- Free service: https://uptimerobot.com
- Set it to ping your backend every 5 minutes
- Keeps service from sleeping

**Option 3: Switch to Paid Hosting**
- Railway ($5/month minimum)
- Heroku ($7/month minimum)
- AWS (pay per use)

---

## Problem 5: "CORS error" or "Blocked by browser"

### Error Message
```
Access to XMLHttpRequest at 'https://...' from origin 'https://...' 
has been blocked by CORS policy
```

### Solutions

**Check 1: Verify FRONTEND_URL**
In backend environment variables:
```
FRONTEND_URL=https://your-correct-frontend-url.netlify.app
```

**Check 2: Redeploy Backend**
After changing FRONTEND_URL:
1. Go to Render dashboard
2. Click "Manual Deploy"
3. Wait for redeploy to complete

**Check 3: Clear Browser Cache**
```
Windows: Ctrl + Shift + Delete
Mac: Cmd + Shift + Delete
Then clear all cache
```

**Check 4: Test with curl**
```bash
curl -H "Origin: https://your-frontend-url.netlify.app" \
  https://your-backend.onrender.com/api/profile
```

Should see `Access-Control-Allow-Origin` header.

---

## Problem 6: "500 Internal Server Error"

### Solutions

**Check 1: Backend Logs**
- Render dashboard → Logs tab
- Look for error messages
- Most common:
  - `SUPABASE_URL is undefined` → Add to environment variables
  - `SUPABASE_KEY is undefined` → Add to environment variables
  - Database connection failed → Check Supabase credentials

**Check 2: Environment Variables**
Verify all required variables are set:
```
PORT=5000
NODE_ENV=production
FRONTEND_URL=https://...
JWT_SECRET=...
ADMIN_SECRET=...
SUPABASE_URL=https://...
SUPABASE_KEY=...
```

**Check 3: Database Connection**
Test Supabase connection in Render logs:
```bash
# SSH into Render and test:
node -e "const { createClient } = require('@supabase/supabase-js');
const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
sb.from('profile').select('*').then(r => console.log(r));"
```

---

## Problem 7: "Database tables don't exist"

### Cause
SQL schema wasn't run in Supabase.

### Solutions

**Step 1: Go to Supabase SQL Editor**
1. Supabase dashboard → SQL Editor
2. Click "New Query"

**Step 2: Run Database Schema**
1. Copy entire contents of `database-schema.sql`
2. Paste into SQL editor
3. Click "Run"
4. Wait for success message

**Step 3: Verify Tables Created**
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```

Should show tables like: admins, profile, cv, experience, projects, etc.

---

## Problem 8: "Port already in use" (Local Development)

### Cause
Another process is using port 5000.

### Solutions

**Option 1: Use Different Port**
```bash
PORT=5001 npm start
```

**Option 2: Kill Process Using Port**
```bash
# Linux/Mac:
lsof -i :5000
kill -9 <PID>

# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**Option 3: Use New Terminal Window**
- Close existing terminal with running server
- Open new terminal
- Run `npm start`

---

## Problem 9: "Netlify deployment fails"

### Cause
HTML file format or build issues.

### Solutions

**Check 1: File Format**
1. Ensure `frontend.html` is valid HTML
2. No syntax errors in HTML or JavaScript
3. Use online validator: https://validator.w3.org/

**Check 2: File Size**
- If HTML file is > 100MB, Netlify may reject
- Check file size: `ls -lh frontend.html`
- Split into smaller files if needed

**Check 3: Special Characters in Filename**
- Use only: `a-z`, `A-Z`, `0-9`, `-`, `_`, `.`
- Rename: `frontend-portfolio.html` (not `frontend (1).html`)

**Check 4: Redeploy**
1. In Netlify dashboard
2. Click "Trigger deploy" → "Deploy site"

---

## Problem 10: "Files uploaded but can't download"

### Cause
Incorrect file URL or Supabase permissions.

### Solutions

**Check 1: Storage Bucket is Public**
See "Problem 2" above.

**Check 2: Correct File URL Format**
Files should have URL like:
```
https://your-project.supabase.co/storage/v1/object/public/portfolio/cv/1234567890-filename.pdf
```

**Check 3: Test Download**
Try accessing file URL in browser:
```
https://your-project.supabase.co/storage/v1/object/public/portfolio/filename
```

Should download, not show 404.

**Check 4: Verify Upload Success**
In admin panel, check upload response:
1. Open browser DevTools (F12)
2. Go to Network tab
3. Upload a file
4. Check response shows file URL

---

## General Debugging Tips

### Enable Debug Logging
In `server.js`, add before routes:
```javascript
if (process.env.DEBUG) {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    console.log('Headers:', req.headers);
    console.log('Body:', req.body);
    next();
  });
}
```

Set in environment:
```
DEBUG=true
```

### Test API Endpoints
```bash
# Test profile endpoint
curl https://your-backend.onrender.com/api/profile

# Test with auth
curl -H "Authorization: Bearer YOUR_TOKEN" \
  https://your-backend.onrender.com/api/profile
```

### Check Browser Console
1. Open portfolio in browser
2. Press F12 (DevTools)
3. Go to Console tab
4. Look for errors
5. Go to Network tab
6. Check failed requests

### Supabase Logs
1. Supabase dashboard
2. Logs → "Postgres Logs"
3. Shows database errors

---

## Still Having Issues?

1. **Check platform status**:
   - Render: https://status.render.com
   - Netlify: https://www.netlify.com/status
   - Supabase: https://status.supabase.com

2. **Review documentation**:
   - Express: https://expressjs.com/en/starter/faq.html
   - Supabase: https://supabase.com/docs
   - Render: https://render.com/docs

3. **Check backend logs** (most important!)
   - Render → Logs tab
   - Usually shows exact error

4. **Test locally first**
   - Run `npm install`
   - Create `.env` with test values
   - Run `npm start`
   - Test on `http://localhost:5000`

5. **Create GitHub issue** with:
   - Error message
   - Deployment platform
   - Environment variables (minus secrets)
   - Backend logs

**Good luck! 🚀**
