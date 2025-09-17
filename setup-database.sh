#!/bin/bash

echo "Setting up Contract Management SaaS Database..."
echo

echo "Step 1: Starting PostgreSQL with Docker..."
docker-compose up -d

echo
echo "Step 2: Waiting for database to be ready..."
sleep 10

echo
echo "Step 3: Checking database status..."
docker-compose ps

echo
echo "Step 4: Testing database connection..."
docker exec contract-db psql -U contract_user -d contract_db -c "SELECT version();"

echo
echo "Step 5: Verifying pgvector extension..."
docker exec contract-db psql -U contract_user -d contract_db -c "SELECT * FROM pg_extension WHERE extname = 'vector';"

echo
echo "✅ Database setup complete!"
echo
echo "Connection details:"
echo "Host: localhost"
echo "Port: 5432"
echo "Database: contract_db"
echo "Username: contract_user"
echo "Password: your_secure_password"
echo
echo "Next steps:"
echo "1. Copy backend/.env.example to backend/.env"
echo "2. Update the database credentials in backend/.env"
echo "3. Run: cd backend && python -m venv venv && source venv/bin/activate"
echo "4. Run: pip install -r requirements.txt"
echo "5. Run: alembic upgrade head"
echo "6. Run: uvicorn main:app --reload"
echo
