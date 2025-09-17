# 🚀 SaaS Dashboard - Vercel Deployment Guide

## 📋 **Quick Deployment Checklist**

### ✅ **Pre-Deployment Setup:**
1. **Supabase Database Ready** ✅
2. **Environment Variables Prepared** ✅
3. **Frontend Build Working** ✅
4. **Backend API Tested** ✅

## 🌐 **Vercel Deployment Steps:**

### **Step 1: Connect Repository**
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Import from GitHub: `https://github.com/AmitJPatil13/SaaS-Dashboard`

### **Step 2: Configure Build Settings**
```
Framework Preset: Vite
Root Directory: frontend
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

### **Step 3: Add Environment Variables**
In Vercel Dashboard → Settings → Environment Variables, add:

#### **🗄️ Database (Required)**
```
DATABASE_URL = postgresql://postgres:YOUR_PASSWORD@db.YOUR_PROJECT_ID.supabase.co:5432/postgres
```

#### **🔐 Security (Required)**
```
SECRET_KEY = your-32-character-secret-key-here
ALGORITHM = HS256
ACCESS_TOKEN_EXPIRE_MINUTES = 30
```

#### **🌐 CORS (Required)**
```
CORS_ORIGINS = ["https://your-app-name.vercel.app"]
```

#### **⚙️ Optional Settings**
```
ENVIRONMENT = production
LOG_LEVEL = INFO
MAX_FILE_SIZE = 10485760
ALLOWED_EXTENSIONS = pdf,txt,docx
```

### **Step 4: Deploy**
1. Click "Deploy"
2. Wait for build to complete
3. Test your live application

## 🔧 **Environment Variables Values:**

### **Get Your Supabase DATABASE_URL:**
1. Supabase Dashboard → Settings → Database
2. Copy connection string
3. Replace `[YOUR-PASSWORD]` with your password

### **Generate SECRET_KEY:**
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### **Update CORS_ORIGINS:**
- Replace with your actual Vercel domain
- Example: `["https://saas-dashboard-amit.vercel.app"]`

## 🎯 **Expected Result:**
- **Frontend:** https://your-app.vercel.app
- **API:** https://your-app.vercel.app/api/health
- **Database:** Connected to Supabase
- **Features:** All pages working with real data

## 🐛 **Troubleshooting:**

### **Build Fails:**
- Check Node.js version (use 18.x)
- Verify all dependencies in package.json

### **Database Connection Issues:**
- Verify DATABASE_URL format
- Check Supabase connection settings
- Ensure password is correct

### **CORS Errors:**
- Update CORS_ORIGINS with your Vercel domain
- Include both http and https versions

## 📞 **Support:**
If deployment fails, check:
1. Vercel build logs
2. Environment variables spelling
3. Supabase connection settings
4. GitHub repository access
