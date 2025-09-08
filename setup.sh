#!/bin/bash

echo "🚀 Setting up DOCX Processor..."

# Create backend directories
mkdir -p backend/src/{config,controllers,models,middleware,routes,services,workers,utils,uploads/{temp,processed,templates},logs}

# Create frontend directories  
mkdir -p frontend/src/{components/{common,dashboard,templates,jobs,files,auth},pages,hooks,services,store,utils,styles}
mkdir -p frontend/public

# Set permissions
chmod -R 755 backend/src/uploads
chmod -R 755 backend/src/logs

echo "✅ Directory structure created!"
echo "📦 Run 'npm install' in both backend and frontend folders"
echo "🔧 Update the .env file with your MongoDB Atlas connection string"
echo "🚀 Start backend: cd backend && npm run dev"
echo "🎨 Start frontend: cd frontend && npm run dev"
echo ""
echo "🌟 Your DOCX Processor will be available at:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"