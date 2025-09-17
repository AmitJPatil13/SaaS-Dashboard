# Contract Management SaaS Prototype

A full-stack SaaS application for contract management with AI-powered insights and natural language querying.

## 🚀 Features

- **Multi-tenant Authentication**: Secure JWT-based user management
- **Contract Upload**: Drag & drop support for PDF/TXT/DOCX files
- **AI-Powered Parsing**: Document chunking and embedding generation
- **Vector Search**: Natural language querying with pgvector
- **Business Dashboard**: Professional interface with insights and analytics
- **Real-time Processing**: Progress tracking and error handling

## 🏗️ Architecture

```
├── frontend/          # React + Tailwind CSS
├── backend/           # FastAPI + PostgreSQL
├── database/          # Schema and migrations
└── docs/             # Documentation and diagrams
```

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Axios** for API calls
- **React Query** for state management

### Backend
- **FastAPI** (Python 3.9+)
- **PostgreSQL** with pgvector extension
- **SQLAlchemy** ORM
- **JWT** authentication
- **Pydantic** for data validation

### Database
- **PostgreSQL 15+**
- **pgvector** extension for embeddings
- **Alembic** for migrations

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- PostgreSQL 15+ with pgvector
- Docker (optional)

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn main:app --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Database Setup
```bash
# Using Docker
docker run --name contract-db -e POSTGRES_PASSWORD=password -p 5432:5432 -d pgvector/pgvector:pg15

# Or install pgvector extension manually
CREATE EXTENSION vector;
```

## 📊 Database Schema

See `docs/database-schema.png` for the complete ER diagram.

### Core Tables
- **users**: Authentication and user management
- **documents**: Contract metadata and status
- **chunks**: Document chunks with vector embeddings

## 🌐 API Endpoints

### Authentication
- `POST /auth/signup` - User registration
- `POST /auth/login` - User login
- `GET /auth/me` - Get current user

### Contracts
- `GET /contracts` - List user contracts
- `GET /contracts/{id}` - Get contract details
- `POST /contracts/upload` - Upload new contract
- `DELETE /contracts/{id}` - Delete contract

### Query
- `POST /query` - Natural language contract search

## 🎨 UI Components

### Pages
- **Login/Signup**: Authentication forms
- **Dashboard**: Contract overview and analytics
- **Upload**: Drag & drop file upload
- **Contract Detail**: Individual contract insights
- **Query**: Natural language search interface

### Features
- Responsive design (desktop + mobile)
- Loading states and error handling
- Real-time progress tracking
- Professional business UI

## 🚀 Deployment

### Frontend (Netlify)
```bash
cd frontend
npm run build
# Deploy dist/ folder to Netlify
```

### Backend (Render/Heroku)
```bash
# See deployment guides in docs/
```

## 🧪 Testing

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test
```

## 📈 Performance

- Vector search with pgvector indexing
- Optimized React rendering
- Database query optimization
- Caching strategies

## 🔒 Security

- JWT token authentication
- Multi-tenant data isolation
- Input validation and sanitization
- CORS configuration
- Environment variable management

## 📝 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

---

Built with ❤️ for enterprise contract management
