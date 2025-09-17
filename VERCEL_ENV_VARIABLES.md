# 🚀 Vercel Deployment Environment Variables

## 📋 **Required Environment Variables**

### 🗄️ **Database Configuration (Supabase)**
```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@db.YOUR_PROJECT_ID.supabase.co:5432/postgres
DATABASE_HOST=db.YOUR_PROJECT_ID.supabase.co
DATABASE_PORT=5432
DATABASE_NAME=postgres
DATABASE_USER=postgres
DATABASE_PASSWORD=YOUR_SUPABASE_PASSWORD
```

### 🔐 **JWT Authentication**
```
SECRET_KEY=your-super-secret-jwt-key-minimum-32-characters-long
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### 📁 **File Upload Configuration**
```
UPLOAD_DIR=/tmp/uploads
MAX_FILE_SIZE=10485760
ALLOWED_EXTENSIONS=pdf,txt,docx
```

### 🤖 **AI/Embedding Configuration**
```
MOCK_EMBEDDING_DIMENSION=1536
MOCK_CHUNK_SIZE=500
MOCK_CHUNK_OVERLAP=50
```

### 🌐 **CORS Configuration**
```
CORS_ORIGINS=["https://your-frontend-domain.vercel.app", "http://localhost:3000"]
```

### ⚙️ **Environment Settings**
```
ENVIRONMENT=production
LOG_LEVEL=INFO
```

## 🎯 **Step-by-Step Vercel Setup:**

### 1. **Frontend Deployment (Vercel)**
- Deploy the `/frontend` folder
- Build Command: `npm run build`
- Output Directory: `dist`
- Install Command: `npm install`

### 2. **Backend Deployment (Vercel Functions)**
- Create `vercel.json` in root
- Deploy backend as serverless functions
- Set all environment variables above

### 3. **Environment Variables in Vercel Dashboard:**
1. Go to your Vercel project dashboard
2. Click "Settings" → "Environment Variables"
3. Add each variable from the list above
4. Set them for "Production", "Preview", and "Development"

## 🔑 **How to Get Your Values:**

### **Supabase Database URL:**
1. Go to your Supabase project dashboard
2. Settings → Database
3. Copy the connection string
4. Replace `[YOUR-PASSWORD]` with your database password

### **Secret Key Generation:**
```bash
# Generate a secure secret key
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### **CORS Origins:**
- Replace with your actual Vercel domain
- Format: `["https://your-app.vercel.app"]`

## 📝 **Example Values:**
```
DATABASE_URL=postgresql://postgres:MySecurePassword123@db.abcdefghijklmnop.supabase.co:5432/postgres
SECRET_KEY=abc123def456ghi789jkl012mno345pqr678stu901vwx234yz
CORS_ORIGINS=["https://saas-dashboard-amit.vercel.app", "http://localhost:3000"]
ENVIRONMENT=production
```

## ⚠️ **Important Notes:**
- Never commit these values to Git
- Use different SECRET_KEY for production
- Update CORS_ORIGINS with your actual domain
- Ensure Supabase allows connections from Vercel IPs
