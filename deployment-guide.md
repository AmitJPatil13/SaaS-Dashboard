# 🚀 Contract Management SaaS - Deployment Guide

## Recommended Deployment Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Database      │
│   (Netlify)     │───▶│   (Render)      │───▶│  (Supabase)     │
│                 │    │                 │    │                 │
│ • React App     │    │ • FastAPI       │    │ • PostgreSQL    │
│ • Static Files  │    │ • Auto-deploy   │    │ • pgvector      │
│ • CDN Global    │    │ • SSL/HTTPS     │    │ • Managed       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Step-by-Step Deployment

### 1. 🗄️ Database Setup (Supabase)

#### Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Sign up/Login with GitHub
3. Click "New Project"
4. Choose organization and fill details:
   - **Name**: `contract-management-saas`
   - **Database Password**: Generate strong password
   - **Region**: Choose closest to your users
5. Wait for project creation (~2 minutes)

#### Enable pgvector Extension
1. Go to **SQL Editor** in Supabase dashboard
2. Run this query:
```sql
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Verify installation
SELECT * FROM pg_extension WHERE extname = 'vector';
```

#### Get Connection Details
1. Go to **Settings** → **Database**
2. Copy the connection string (URI format)
3. Note down individual credentials

### 2. 🖥️ Backend Deployment (Render)

#### Prepare for Render
1. Create `render.yaml` in project root:
```yaml
services:
  - type: web
    name: contract-saas-api
    env: python
    buildCommand: "pip install -r backend/requirements.txt"
    startCommand: "cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT"
    envVars:
      - key: DATABASE_URL
        sync: false
      - key: SECRET_KEY
        generateValue: true
      - key: ENVIRONMENT
        value: production
```

#### Deploy to Render
1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Click "New" → "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Name**: `contract-saas-api`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r backend/requirements.txt`
   - **Start Command**: `cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add environment variables:
   - `DATABASE_URL`: Your Supabase connection string
   - `SECRET_KEY`: Generate a secure key
   - `ENVIRONMENT`: `production`
   - `CORS_ORIGINS`: `["https://your-frontend-domain.netlify.app"]`

### 3. 🌐 Frontend Deployment (Netlify)

#### Prepare Frontend
1. Update `frontend/.env.production`:
```env
VITE_API_URL=https://your-backend-url.onrender.com
VITE_APP_ENV=production
```

2. Create `frontend/netlify.toml`:
```toml
[build]
  base = "frontend/"
  publish = "dist/"
  command = "npm run build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[build.environment]
  NODE_VERSION = "18"
```

#### Deploy to Netlify
1. Go to [netlify.com](https://netlify.com)
2. Sign up with GitHub
3. Click "Add new site" → "Import an existing project"
4. Choose GitHub and select your repository
5. Configure:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
6. Click "Deploy site"

### 4. 🔧 Database Migration

#### Run Alembic Migrations
```bash
# Local setup first
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows

# Install dependencies
pip install -r requirements.txt

# Update DATABASE_URL in .env to point to Supabase
# Then run migrations
alembic upgrade head
```

## 🔒 Security Configuration

### Environment Variables

#### Backend (Render)
```env
DATABASE_URL=postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres
SECRET_KEY=your-super-secret-jwt-key-min-32-characters
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
ENVIRONMENT=production
CORS_ORIGINS=["https://your-app.netlify.app"]
LOG_LEVEL=INFO
```

#### Frontend (Netlify)
```env
VITE_API_URL=https://your-api.onrender.com
VITE_APP_ENV=production
VITE_APP_NAME=Contract Management SaaS
```

## 📊 Cost Breakdown (Monthly)

| Service | Free Tier | Paid Starts |
|---------|-----------|-------------|
| **Supabase** | 500MB DB, 50K users | $25/month |
| **Render** | 750 hours/month | $7/month |
| **Netlify** | 100GB bandwidth | $19/month |
| **Total** | **FREE** | **$51/month** |

## 🚀 Go-Live Checklist

- [ ] Supabase project created and pgvector enabled
- [ ] Backend deployed to Render with correct env vars
- [ ] Frontend deployed to Netlify
- [ ] Database migrations completed
- [ ] CORS configured correctly
- [ ] SSL/HTTPS working on all endpoints
- [ ] Test user signup/login flow
- [ ] Test file upload and processing
- [ ] Test natural language queries
- [ ] Monitor logs for any errors

## 🔧 Post-Deployment

### Custom Domain (Optional)
1. **Frontend**: Add custom domain in Netlify settings
2. **Backend**: Add custom domain in Render settings
3. **Update CORS**: Update backend CORS_ORIGINS with new domain

### Monitoring
1. **Render**: Built-in logs and metrics
2. **Netlify**: Analytics and performance monitoring
3. **Supabase**: Database metrics and query performance

### Scaling
- **Database**: Supabase auto-scales, upgrade plan when needed
- **Backend**: Render auto-scales, can upgrade to dedicated instances
- **Frontend**: Netlify CDN handles global traffic automatically

## 🆘 Troubleshooting

### Common Issues
1. **CORS Errors**: Check CORS_ORIGINS in backend env vars
2. **Database Connection**: Verify DATABASE_URL format
3. **Build Failures**: Check Node.js/Python versions
4. **404 on Refresh**: Ensure Netlify redirects are configured

Your SaaS is now live and scalable! 🎉
