// ============================================================
// PORTFOLIO BACKEND - Express.js Server with Supabase
// ============================================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createClient } = require('@supabase/supabase-js');

// ============================================================
// INITIALIZATION
// ============================================================

const app = express();
const PORT = process.env.PORT || 5000;

// Supabase Client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors({
  origin: [process.env.FRONTEND_URL || 'http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));

// ============================================================
// MULTER CONFIGURATION (updated file filter)
// ============================================================
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    // Allow all files except dangerous executable types
    const ext = path.extname(file.originalname).toLowerCase();
    const dangerous = ['.exe', '.bat', '.sh', '.com', '.scr', '.pif', '.cmd', '.msi', '.vbs', '.jar', '.app', '.deb', '.rpm'];
    if (dangerous.includes(ext)) {
      cb(new Error('Executable files are not allowed for security reasons.'));
    } else {
      cb(null, true);
    }
  }
});

// ============================================================
// AUTHENTICATION ROUTES
// ============================================================

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, adminSecret } = req.body;
    if (adminSecret !== process.env.ADMIN_SECRET) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const { data, error } = await supabase
      .from('admins')
      .insert([{ email, password_hash: hashedPassword, created_at: new Date() }])
      .select();
    if (error) throw error;
    res.json({ success: true, message: 'Admin registered successfully' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .eq('email', email)
      .single();
    if (error || !data) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const validPassword = await bcrypt.compare(password, data.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { id: data.id, email: data.email, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({
      success: true,
      token,
      user: { id: data.id, email: data.email, role: 'admin' }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/verify', (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ valid: true, user: decoded });
  } catch (error) {
    res.status(401).json({ valid: false, error: 'Invalid token' });
  }
});

// ============================================================
// PROFILE ROUTES
// ============================================================

app.get('/api/profile', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('profile')
      .select('*')
      .limit(1)
      .single();
    if (error || !data) {
      return res.json({ name: '', title: '', bio: '', email: '', phone: '', location: '' });
    }
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/profile', authenticateToken, async (req, res) => {
  try {
    const { name, title, bio, email, phone, location, profileImage } = req.body;
    let profileImageUrl = null;
    if (profileImage && profileImage.startsWith('data:')) {
      profileImageUrl = await uploadImage(profileImage, 'profile');
    }
    const updateData = { name, title, bio, email, phone, location, updated_at: new Date() };
    if (profileImageUrl) {
      updateData.profile_image_url = profileImageUrl;
    }
    const { data: existing } = await supabase
      .from('profile')
      .select('id')
      .limit(1)
      .single();
    let result;
    if (existing) {
      result = await supabase
        .from('profile')
        .update(updateData)
        .eq('id', existing.id)
        .select();
    } else {
      result = await supabase
        .from('profile')
        .insert([{ ...updateData }])
        .select();
    }
    if (result.error) throw result.error;
    res.json({ success: true, profile: result.data[0] });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// CV ROUTES
// ============================================================

app.get('/api/cv', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('cv')
      .select('*')
      .limit(1)
      .single();
    if (error || !data) {
      return res.json({ summary: '', skills: [], downloadUrl: null });
    }
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/cv', authenticateToken, upload.single('cvFile'), async (req, res) => {
  try {
    const { summary, skills } = req.body;
    let cvUrl = null;
    if (req.file) {
      cvUrl = await uploadFile(req.file, 'cv');
    }
    const updateData = {
      summary,
      skills: Array.isArray(skills) ? skills : skills?.split(',').map(s => s.trim()),
      updated_at: new Date()
    };
    if (cvUrl) {
      updateData.download_url = cvUrl;
    }
    const { data: existing } = await supabase
      .from('cv')
      .select('id')
      .limit(1)
      .single();
    let result;
    if (existing) {
      result = await supabase
        .from('cv')
        .update(updateData)
        .eq('id', existing.id)
        .select();
    } else {
      result = await supabase
        .from('cv')
        .insert([{ ...updateData }])
        .select();
    }
    if (result.error) throw result.error;
    res.json({ success: true, cv: result.data[0] });
  } catch (error) {
    console.error('CV update error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// EXPERIENCE ROUTES (FIXED WITH DATE HANDLING)
// ============================================================

app.get('/api/experience', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('experience')
      .select('*')
      .order('start_date', { ascending: false });

    if (error) throw error;

    if (!data || data.length === 0) {
      return res.json([]);
    }

    // Safely convert responsibilities to items array
    const experiences = data.map(exp => ({
      ...exp,
      items: (typeof exp.responsibilities === 'string' && exp.responsibilities.trim() !== '')
        ? exp.responsibilities.split('\n').filter(item => item.trim() !== '')
        : []
    }));

    res.json(experiences);
  } catch (error) {
    console.error('Get experience error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create Experience (Admin only)
app.post('/api/experience', authenticateToken, upload.single('document'), async (req, res) => {
  try {
    const { title, company, duration, description, startDate, endDate, items } = req.body;
    let documentUrl = null;

    if (req.file) {
      documentUrl = await uploadFile(req.file, 'experience');
    }

    // Convert items array to multi-line text
    const responsibilitiesText = (items && Array.isArray(items) && items.length > 0)
      ? items.filter(item => item.trim() !== '').join('\n')
      : null;

    // Parse dates properly
    const start_date = parseDate(startDate);
    const end_date = parseDate(endDate);

    const { data, error } = await supabase
      .from('experience')
      .insert([{
        title,
        company,
        duration,
        description,
        responsibilities: responsibilitiesText,
        start_date,
        end_date,
        document_url: documentUrl,
        created_at: new Date()
      }])
      .select();

    if (error) throw error;
    res.json({ success: true, experience: data[0] });
  } catch (error) {
    console.error('Experience create error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update Experience (Admin only)
app.put('/api/experience/:id', authenticateToken, upload.single('document'), async (req, res) => {
  try {
    const { title, company, duration, description, startDate, endDate, items } = req.body;
    let documentUrl = null;

    if (req.file) {
      documentUrl = await uploadFile(req.file, 'experience');
    }

    // Convert items array to multi-line text
    const responsibilitiesText = (items && Array.isArray(items) && items.length > 0)
      ? items.filter(item => item.trim() !== '').join('\n')
      : null;

    // Parse dates properly
    const start_date = parseDate(startDate);
    const end_date = parseDate(endDate);

    const updateData = {
      title,
      company,
      duration,
      description,
      responsibilities: responsibilitiesText,
      start_date,
      end_date
    };

    if (documentUrl) updateData.document_url = documentUrl;

    const { data, error } = await supabase
      .from('experience')
      .update(updateData)
      .eq('id', req.params.id)
      .select();

    if (error) throw error;
    res.json({ success: true, experience: data[0] });
  } catch (error) {
    console.error('Experience update error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete Experience (Admin only)
app.delete('/api/experience/:id', authenticateToken, async (req, res) => {
  try {
    const { error } = await supabase
      .from('experience')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (error) {
    console.error('Experience delete error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// PROJECTS ROUTES
// ============================================================

app.get('/api/projects', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/projects', authenticateToken, upload.array('files', 10), async (req, res) => {
  try {
    const { title, description, technologies, liveUrl, repoUrl, thumbnail } = req.body;
    let thumbnailUrl = null;
    const fileUrls = [];

    if (thumbnail && thumbnail.startsWith('data:')) {
      thumbnailUrl = await uploadImage(thumbnail, 'projects');
    }

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const fileUrl = await uploadFile(file, 'projects');
        fileUrls.push({ name: file.originalname, url: fileUrl });
      }
    }

    const { data, error } = await supabase
      .from('projects')
      .insert([{
        title,
        description,
        technologies: Array.isArray(technologies) ? technologies : technologies?.split(',').map(t => t.trim()),
        live_url: liveUrl,
        repo_url: repoUrl,
        thumbnail_url: thumbnailUrl,
        files: fileUrls,
        created_at: new Date()
      }])
      .select();

    if (error) throw error;
    res.json({ success: true, project: data[0] });
  } catch (error) {
    console.error('Project create error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/projects/:id', authenticateToken, upload.array('files', 10), async (req, res) => {
  try {
    const { title, description, technologies, liveUrl, repoUrl, thumbnail } = req.body;
    let thumbnailUrl = null;
    const fileUrls = [];

    if (thumbnail && thumbnail.startsWith('data:')) {
      thumbnailUrl = await uploadImage(thumbnail, 'projects');
    }

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const fileUrl = await uploadFile(file, 'projects');
        fileUrls.push({ name: file.originalname, url: fileUrl });
      }
    }

    const updateData = {
      title,
      description,
      technologies: Array.isArray(technologies) ? technologies : technologies?.split(',').map(t => t.trim()),
      live_url: liveUrl,
      repo_url: repoUrl
    };

    if (thumbnailUrl) updateData.thumbnail_url = thumbnailUrl;
    if (fileUrls.length > 0) updateData.files = fileUrls;

    const { data, error } = await supabase
      .from('projects')
      .update(updateData)
      .eq('id', req.params.id)
      .select();

    if (error) throw error;
    res.json({ success: true, project: data[0] });
  } catch (error) {
    console.error('Project update error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/projects/:id', authenticateToken, async (req, res) => {
  try {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (error) {
    console.error('Project delete error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// CERTIFICATES ROUTES
// ============================================================

app.get('/api/certificates', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('certificates')
      .select('*')
      .order('date', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/certificates', authenticateToken, upload.single('certificate'), async (req, res) => {
  try {
    const { name, issuer, date, certificateImage } = req.body;
    let certificateUrl = null;
    if (certificateImage && certificateImage.startsWith('data:')) {
      certificateUrl = await uploadImage(certificateImage, 'certificates');
    } else if (req.file) {
      certificateUrl = await uploadFile(req.file, 'certificates');
    }
    const { data, error } = await supabase
      .from('certificates')
      .insert([{
        name,
        issuer,
        date,
        certificate_url: certificateUrl,
        created_at: new Date()
      }])
      .select();
    if (error) throw error;
    res.json({ success: true, certificate: data[0] });
  } catch (error) {
    console.error('Certificate create error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/certificates/:id', authenticateToken, upload.single('certificate'), async (req, res) => {
  try {
    const { name, issuer, date, certificateImage } = req.body;
    let certificateUrl = null;
    if (certificateImage && certificateImage.startsWith('data:')) {
      certificateUrl = await uploadImage(certificateImage, 'certificates');
    } else if (req.file) {
      certificateUrl = await uploadFile(req.file, 'certificates');
    }
    const updateData = { name, issuer, date };
    if (certificateUrl) updateData.certificate_url = certificateUrl;
    const { data, error } = await supabase
      .from('certificates')
      .update(updateData)
      .eq('id', req.params.id)
      .select();
    if (error) throw error;
    res.json({ success: true, certificate: data[0] });
  } catch (error) {
    console.error('Certificate update error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/certificates/:id', authenticateToken, async (req, res) => {
  try {
    const { error } = await supabase
      .from('certificates')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (error) {
    console.error('Certificate delete error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// PUBLICATIONS ROUTES
// ============================================================

app.get('/api/publications', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('publications')
      .select('*')
      .order('date', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/publications', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    const { title, journal, date, url, fileData } = req.body;
    let fileUrl = null;
    if (fileData && fileData.startsWith('data:')) {
      fileUrl = await uploadImage(fileData, 'publications');
    } else if (req.file) {
      fileUrl = await uploadFile(req.file, 'publications');
    }
    const { data, error } = await supabase
      .from('publications')
      .insert([{
        title,
        journal,
        date,
        url,
        file_url: fileUrl,
        created_at: new Date()
      }])
      .select();
    if (error) throw error;
    res.json({ success: true, publication: data[0] });
  } catch (error) {
    console.error('Publication create error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/publications/:id', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    const { title, journal, date, url, fileData } = req.body;
    let fileUrl = null;
    if (fileData && fileData.startsWith('data:')) {
      fileUrl = await uploadImage(fileData, 'publications');
    } else if (req.file) {
      fileUrl = await uploadFile(req.file, 'publications');
    }
    const updateData = { title, journal, date, url };
    if (fileUrl) updateData.file_url = fileUrl;
    const { data, error } = await supabase
      .from('publications')
      .update(updateData)
      .eq('id', req.params.id)
      .select();
    if (error) throw error;
    res.json({ success: true, publication: data[0] });
  } catch (error) {
    console.error('Publication update error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/publications/:id', authenticateToken, async (req, res) => {
  try {
    const { error } = await supabase
      .from('publications')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (error) {
    console.error('Publication delete error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// AWARDS ROUTES
// ============================================================

app.get('/api/awards', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('awards')
      .select('*')
      .order('date', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/awards', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    const { name, issuer, date, description, awardImage } = req.body;
    let imageUrl = null;
    if (awardImage && awardImage.startsWith('data:')) {
      imageUrl = await uploadImage(awardImage, 'awards');
    } else if (req.file) {
      imageUrl = await uploadFile(req.file, 'awards');
    }
    const { data, error } = await supabase
      .from('awards')
      .insert([{
        name,
        issuer,
        date,
        description,
        image_url: imageUrl,
        created_at: new Date()
      }])
      .select();
    if (error) throw error;
    res.json({ success: true, award: data[0] });
  } catch (error) {
    console.error('Award create error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/awards/:id', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    const { name, issuer, date, description, awardImage } = req.body;
    let imageUrl = null;
    if (awardImage && awardImage.startsWith('data:')) {
      imageUrl = await uploadImage(awardImage, 'awards');
    } else if (req.file) {
      imageUrl = await uploadFile(req.file, 'awards');
    }
    const updateData = { name, issuer, date, description };
    if (imageUrl) updateData.image_url = imageUrl;
    const { data, error } = await supabase
      .from('awards')
      .update(updateData)
      .eq('id', req.params.id)
      .select();
    if (error) throw error;
    res.json({ success: true, award: data[0] });
  } catch (error) {
    console.error('Award update error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/awards/:id', authenticateToken, async (req, res) => {
  try {
    const { error } = await supabase
      .from('awards')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (error) {
    console.error('Award delete error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// CAD MODELS ROUTES (UPDATED with multiple file support and PUT)
// ============================================================

app.get('/api/cad', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('cad_models')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/cad', authenticateToken, upload.array('files', 10), async (req, res) => {
  try {
    const { name, description, thumbnail } = req.body;
    let thumbnailUrl = null;
    const fileUrls = [];

    if (thumbnail && thumbnail.startsWith('data:')) {
      thumbnailUrl = await uploadImage(thumbnail, 'cad');
    }

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const fileUrl = await uploadFile(file, 'cad');
        fileUrls.push({ name: file.originalname, url: fileUrl });
      }
    }

    const { data, error } = await supabase
      .from('cad_models')
      .insert([{
        name,
        description,
        model_url: null, // kept for backward compatibility
        thumbnail_url: thumbnailUrl,
        files: fileUrls,
        created_at: new Date()
      }])
      .select();

    if (error) throw error;
    res.json({ success: true, cad: data[0] });
  } catch (error) {
    console.error('CAD create error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/cad/:id', authenticateToken, upload.array('files', 10), async (req, res) => {
  try {
    const { name, description, thumbnail } = req.body;
    let thumbnailUrl = null;
    const fileUrls = [];

    if (thumbnail && thumbnail.startsWith('data:')) {
      thumbnailUrl = await uploadImage(thumbnail, 'cad');
    }

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const fileUrl = await uploadFile(file, 'cad');
        fileUrls.push({ name: file.originalname, url: fileUrl });
      }
    }

    // Fetch existing files to preserve them
    const { data: existing, error: fetchError } = await supabase
      .from('cad_models')
      .select('files')
      .eq('id', req.params.id)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') throw fetchError;

    const existingFiles = existing?.files || [];
    const mergedFiles = [...existingFiles, ...fileUrls]; // append new files

    const updateData = {
      name,
      description,
      files: mergedFiles,
      updated_at: new Date()
    };
    if (thumbnailUrl) updateData.thumbnail_url = thumbnailUrl;

    const { data, error } = await supabase
      .from('cad_models')
      .update(updateData)
      .eq('id', req.params.id)
      .select();

    if (error) throw error;
    res.json({ success: true, cad: data[0] });
  } catch (error) {
    console.error('CAD update error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/cad/:id', authenticateToken, async (req, res) => {
  try {
    const { error } = await supabase
      .from('cad_models')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (error) {
    console.error('CAD delete error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// HELPER FUNCTIONS
// ============================================================

// Helper function to convert various date formats to YYYY-MM-DD
function parseDate(dateString) {
  if (!dateString || dateString === 'Present' || dateString === 'present') {
    return null;
  }
  
  // If already in YYYY-MM-DD format, return as is
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return dateString;
  }
  
  try {
    // Try parsing as Date object
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      // Convert to YYYY-MM-DD
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  } catch (e) {}
  
  return null;
}

// Authenticate Token Middleware
function authenticateToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// Upload Image to Supabase Storage
async function uploadImage(dataUrl, folder) {
  try {
    const base64Data = dataUrl.split(',')[1];
    const buffer = Buffer.from(base64Data, 'base64');
    const filename = `${folder}/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.jpg`;
    const { error } = await supabase.storage
      .from('portfolio')
      .upload(filename, buffer, {
        contentType: 'image/jpeg',
        upsert: false
      });
    if (error) throw error;
    const { data } = supabase.storage.from('portfolio').getPublicUrl(filename);
    return data.publicUrl;
  } catch (error) {
    console.error('Image upload error:', error);
    throw error;
  }
}

// Upload File to Supabase Storage (with filename sanitization)
async function uploadFile(file, folder) {
  try {
    // Sanitize filename: remove special chars, replace spaces with underscores
    const originalName = file.originalname;
    const sanitized = originalName
      .replace(/[^a-zA-Z0-9.\-_]/g, '_') // replace any non-alphanumeric, dot, dash, underscore with '_'
      .replace(/_+/g, '_'); // collapse multiple underscores
    // Keep extension
    const ext = sanitized.includes('.') ? '.' + sanitized.split('.').pop() : '';
    const base = sanitized.replace(/\.[^.]+$/, '');
    // Truncate long names but keep enough
    const maxBaseLen = 80;
    const finalBase = base.length > maxBaseLen ? base.substring(0, maxBaseLen) : base;
    const finalName = `${finalBase}${ext}`;
    // Ensure unique with timestamp
    const filename = `${folder}/${Date.now()}-${finalName}`;

    const { error } = await supabase.storage
      .from('portfolio')
      .upload(filename, file.buffer, {
        contentType: file.mimetype,
        upsert: false
      });
    if (error) throw error;
    const { data } = supabase.storage.from('portfolio').getPublicUrl(filename);
    return data.publicUrl;
  } catch (error) {
    console.error('File upload error:', error);
    throw error;
  }
}

// ============================================================
// ERROR HANDLING & START SERVER
// ============================================================

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`✅ Portfolio API Server running on port ${PORT}`);
  console.log(`📦 Database: Supabase`);
  console.log(`🔐 Authentication: JWT`);
});

module.exports = app;