# StockMaster - Quick Start Guide

## 🚀 Backend Setup (5 minutes)

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your settings (minimum required):
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/stockmaster
JWT_SECRET=your_secret_key_here
```

### 3. Start MongoDB
```bash
# Make sure MongoDB is running on your system
# Windows: mongod
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

### 4. Seed Database (Optional)
```bash
npm run seed
```

This creates test data with 3 users:
- **Admin**: admin@stockmaster.com / admin123
- **Manager**: manager@stockmaster.com / manager123  
- **Staff**: staff@stockmaster.com / staff123

### 5. Start Backend Server
```bash
npm run dev
```

Backend running at: `http://localhost:5000`

---

## 🎨 Frontend Setup (5 minutes)

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

Frontend running at: `http://localhost:5173`

---

## ✅ Verify Installation

### Test Backend Health
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "API is running",
  "timestamp": "2024-01-15T10:00:00.000Z"
}
```

### Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@stockmaster.com","password":"admin123"}'
```

---

## 📱 Access the Application

1. Open browser: `http://localhost:5173`
2. Login with test credentials:
   - Email: `admin@stockmaster.com`
   - Password: `admin123`

---

## 🐛 Common Issues

### Port Already in Use
```bash
# Change PORT in backend/.env
PORT=5001

# Or kill the process using port 5000
# Windows: netstat -ano | findstr :5000
# Mac/Linux: lsof -ti:5000 | xargs kill
```

### MongoDB Connection Error
```bash
# Make sure MongoDB is running
# Check MONGO_URI in .env matches your MongoDB setup
```

### Dependencies Installation Failed
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Next Steps

1. **Explore the Dashboard**: View KPIs and recent operations
2. **Add Products**: Go to Products page and create your first product
3. **Create Receipt**: Add incoming stock to a warehouse
4. **Generate Reports**: Check stock ledger and movement history
5. **Set Up Notifications**: Configure low stock alerts

---

## 🔧 Development Commands

### Backend
```bash
npm run dev      # Start with nodemon (auto-restart)
npm start        # Start production server
npm run seed     # Seed database with test data
```

### Frontend
```bash
npm run dev      # Start dev server
npm run build    # Build for production
npm run preview  # Preview production build
```

---

## 📖 Documentation

- **Backend API**: See `backend/README.md` for complete API documentation
- **Frontend Components**: All components are documented with JSDoc
- **Database Schema**: Check `backend/src/models/` for Mongoose schemas

---

## 💡 Tips

- Use **admin** account for full system access
- Use **manager** for daily operations
- Use **warehouse_staff** to test warehouse-specific features
- Check browser console for any frontend errors
- Check terminal for backend logs

---

**Need Help?** Check the README files or open an issue on GitHub.
