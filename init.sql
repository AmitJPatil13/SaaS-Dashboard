-- Initialize the database with pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Verify the extension is installed
SELECT * FROM pg_extension WHERE extname = 'vector';

-- Create a test table to verify pgvector is working
CREATE TABLE IF NOT EXISTS vector_test (
    id SERIAL PRIMARY KEY,
    embedding vector(1536)
);

-- Insert a test vector
INSERT INTO vector_test (embedding) VALUES ('[0.1, 0.2, 0.3]');

-- Clean up test table
DROP TABLE vector_test;
