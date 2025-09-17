# Database Schema Design

## Entity Relationship Diagram

The database consists of three main tables designed for multi-tenant contract management with vector embeddings.

## Tables

### 1. users
Primary table for authentication and user management.

```sql
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);
```

**Fields:**
- `user_id`: Unique identifier (UUID)
- `username`: Unique username for login
- `email`: User email address
- `password_hash`: Bcrypt hashed password
- `created_at`: Account creation timestamp
- `updated_at`: Last update timestamp
- `is_active`: Account status flag

### 2. documents
Stores contract metadata and business information.

```sql
CREATE TABLE documents (
    doc_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500),
    file_size INTEGER,
    mime_type VARCHAR(100),
    uploaded_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Business fields
    contract_name VARCHAR(255),
    parties TEXT[], -- Array of party names
    expiry_date DATE,
    status VARCHAR(50) DEFAULT 'Active', -- Active, Renewal Due, Expired
    risk_score VARCHAR(20) DEFAULT 'Low', -- Low, Medium, High
    
    -- Processing status
    processing_status VARCHAR(50) DEFAULT 'pending', -- pending, processing, completed, failed
    chunk_count INTEGER DEFAULT 0,
    
    -- Metadata
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_documents_user_id ON documents(user_id);
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_documents_expiry ON documents(expiry_date);
CREATE INDEX idx_documents_risk ON documents(risk_score);
```

**Fields:**
- `doc_id`: Unique document identifier
- `user_id`: Foreign key to users table
- `filename`: Stored filename
- `original_filename`: Original upload filename
- `file_path`: Storage path
- `file_size`: File size in bytes
- `mime_type`: File MIME type
- `uploaded_on`: Upload timestamp
- `contract_name`: Business contract name
- `parties`: Array of contracting parties
- `expiry_date`: Contract expiration date
- `status`: Contract status (Active, Renewal Due, Expired)
- `risk_score`: Risk assessment (Low, Medium, High)
- `processing_status`: Document processing state
- `chunk_count`: Number of chunks created
- `metadata`: Additional JSON metadata

### 3. chunks
Stores document chunks with vector embeddings for semantic search.

```sql
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE chunks (
    chunk_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doc_id UUID NOT NULL REFERENCES documents(doc_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    
    -- Content
    text_chunk TEXT NOT NULL,
    chunk_index INTEGER NOT NULL, -- Order within document
    
    -- Vector embedding (1536 dimensions for OpenAI embeddings)
    embedding vector(1536),
    
    -- Metadata
    metadata JSONB, -- page, confidence, etc.
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_chunks_doc_id ON chunks(doc_id);
CREATE INDEX idx_chunks_user_id ON chunks(user_id);
CREATE INDEX idx_chunks_embedding ON chunks USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
```

**Fields:**
- `chunk_id`: Unique chunk identifier
- `doc_id`: Foreign key to documents table
- `user_id`: Foreign key to users table (for multi-tenant isolation)
- `text_chunk`: Actual text content
- `chunk_index`: Order within the document
- `embedding`: Vector embedding (1536 dimensions)
- `metadata`: JSON metadata (page number, confidence, etc.)
- `created_at`: Creation timestamp

## Relationships

```
users (1) ──── (N) documents
documents (1) ──── (N) chunks
users (1) ──── (N) chunks (direct for isolation)
```

## Multi-Tenant Isolation

Every query must include `user_id` filtering to ensure data isolation:

```sql
-- Example queries with proper isolation
SELECT * FROM documents WHERE user_id = $1;
SELECT * FROM chunks WHERE user_id = $1 AND doc_id = $2;
```

## Vector Search Queries

```sql
-- Semantic search with user isolation
SELECT 
    c.chunk_id,
    c.text_chunk,
    c.metadata,
    d.contract_name,
    d.filename,
    1 - (c.embedding <=> $1) as similarity
FROM chunks c
JOIN documents d ON c.doc_id = d.doc_id
WHERE c.user_id = $2
ORDER BY c.embedding <=> $1
LIMIT 10;
```

## Sample Data

```sql
-- Sample user
INSERT INTO users (username, email, password_hash) 
VALUES ('demo@example.com', 'demo@example.com', '$2b$12$...');

-- Sample document
INSERT INTO documents (user_id, filename, contract_name, parties, expiry_date, status, risk_score)
VALUES (
    '550e8400-e29b-41d4-a716-446655440000',
    'msa-contract.pdf',
    'Master Service Agreement',
    ARRAY['Company A', 'Company B'],
    '2024-12-31',
    'Active',
    'Medium'
);

-- Sample chunks
INSERT INTO chunks (doc_id, user_id, text_chunk, chunk_index, embedding, metadata)
VALUES (
    '550e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440000',
    'Termination clause: Either party may terminate with 90 days notice.',
    1,
    '[0.12, -0.45, 0.91, ...]',
    '{"page": 2, "confidence": 0.95}'
);
```

## Performance Considerations

1. **Indexes**: Proper indexing on user_id, doc_id, and vector columns
2. **Vector Index**: IVFFlat index for fast similarity search
3. **Partitioning**: Consider partitioning by user_id for large datasets
4. **Connection Pooling**: Use connection pooling for concurrent access

## Security

1. **Row Level Security**: Consider RLS policies for additional isolation
2. **Input Validation**: Validate all inputs before database operations
3. **Prepared Statements**: Use parameterized queries to prevent SQL injection
4. **Audit Trail**: Consider adding audit tables for compliance
