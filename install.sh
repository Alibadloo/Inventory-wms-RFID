#!/bin/bash
set -e

echo "========================================"
echo "  Hisense WMS - Installation Script"
echo "========================================"

# Check Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker not found. Install Docker first."
    exit 1
fi

if ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose not found."
    exit 1
fi

echo "✅ Docker and Docker Compose found"

# Create .env if missing
if [ ! -f backend/.env ]; then
    cp backend/.env.example backend/.env
    # Generate a random secret key
    SECRET=$(openssl rand -hex 32 2>/dev/null || cat /proc/sys/kernel/random/uuid | tr -d '-')
    sed -i "s/your-super-secret-key-change-this-in-production/$SECRET/" backend/.env
    echo "✅ .env file created with random secret key"
fi

echo ""
echo "🔨 Building and starting services..."
docker compose up -d --build

echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10

# Health check
MAX_RETRIES=30
RETRY=0
while [ $RETRY -lt $MAX_RETRIES ]; do
    if curl -sf http://localhost:8000/health > /dev/null 2>&1; then
        echo "✅ Backend is ready!"
        break
    fi
    RETRY=$((RETRY+1))
    echo "   Waiting... ($RETRY/$MAX_RETRIES)"
    sleep 3
done

echo ""
echo "========================================"
echo "  ✅ Installation Complete!"
echo "========================================"
echo ""
echo "  🌐 Frontend:  http://localhost"
echo "  📡 Backend:   http://localhost:8000"
echo "  📚 API Docs:  http://localhost:8000/api/v1/docs"
echo "  🐰 RabbitMQ:  http://localhost:15672"
echo ""
echo "  👤 Default credentials:"
echo "     Username: admin"
echo "     Password: Admin@1234"
echo ""
echo "  ⚠️  IMPORTANT: Change the admin password after first login!"
echo "========================================"
