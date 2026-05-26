# Quick Start Guide

Get the Sukla Digital Academy vanilla JS project running in minutes!

## 🚀 Quick Start (5 minutes)

### Step 1: Frontend Setup (No Build Required!)

```bash
# Navigate to frontend folder
cd frontend

# Option A: Using Python
python -m http.server 8000

# Option B: Using Node.js (if installed)
npx http-server

# Option C: Just open index.html in browser
# Double-click frontend/index.html
```

**Frontend is now running:** http://localhost:8000

### Step 2: Backend Setup

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Start server
npm start
```

**Backend is now running:** http://localhost:5000

---

## 📱 Testing the Application

### 1. Landing Page
- Open: http://localhost:8000
- Click "Enroll Now" to test signup
- Click "Log In" to test login

### 2. Admin Login
1. Click "Log In"
2. Email: `fq10826@gmail.com`
3. Password: `2008`
4. Click "Authenticate"

### 3. Student Login
1. Click "Log In"
2. Email: `student@sukla.com`
3. Password: `password`
4. Click "Authenticate"

### 4. Create New Student Account
1. Click "Enroll Now"
2. Fill in all fields
3. Click "Create Account"
4. Redirects to student dashboard

---

## 🎯 Key Features to Test

### Landing Page
- ✅ Responsive design (resize browser)
- ✅ Hero section with background slider
- ✅ Smooth scroll to sections
- ✅ Course cards with prices
- ✅ Statistics section
- ✅ Footer

### Student Dashboard
- ✅ Overview with stats
- ✅ My Courses tab
- ✅ Notices tab
- ✅ Profile tab
- ✅ Enroll in courses

### Admin Dashboard
- ✅ Overview statistics
- ✅ Students management
- ✅ Courses management
- ✅ Add new courses
- ✅ Post notices
- ✅ View recent activity

---

## 🔄 Frontend-Backend Integration

### API Endpoints Available

```bash
# Health Check
GET http://localhost:5000/health

# Courses
GET http://localhost:5000/api/courses
POST http://localhost:5000/api/courses

# Users
GET http://localhost:5000/api/users
POST http://localhost:5000/api/auth/register
POST http://localhost:5000/api/auth/login

# Enrollments
POST http://localhost:5000/api/enrollments

# Notices
GET http://localhost:5000/api/notices
POST http://localhost:5000/api/notices

# Dashboard Stats
GET http://localhost:5000/api/dashboard/stats
```

---

## 📊 Data Storage

### Frontend (LocalStorage)
- All data synced to browser's LocalStorage
- Data persists across page refreshes
- No server required for demo

### Backend (Express API)
- Ready for Firebase Firestore integration
- Mock data provided in demo mode
- Can be extended with real database

---

## 🎨 Customization

### Change Colors
Edit `frontend/style.css`:
```css
:root {
    --primary: #3b82f6;        /* Blue */
    --secondary: #a855f7;      /* Purple */
    --dark-bg: #020202;        /* Dark background */
}
```

### Add New Courses
Admin Dashboard → Courses tab → "Add Course" button

### Post Notices
Admin Dashboard → Notices tab → Fill form → Post

---

## ✅ Troubleshooting

### Port Already in Use

```bash
# Check what's using port 5000
lsof -i :5000  # macOS/Linux
netstat -ano | findstr :5000  # Windows

# Kill the process or use different port
PORT=3001 npm start
```

### Frontend Not Loading

```bash
# Make sure you're in frontend directory
cd frontend

# Try different port
python -m http.server 9000
# Access: http://localhost:9000
```

### Backend Not Responding

```bash
# Check if backend is running
curl http://localhost:5000/health

# If not running:
cd backend
npm install
npm start
```

### CORS Issues

1. Make sure backend is running
2. Verify frontend is on http://localhost:8000
3. Check console for specific error

---

## 📁 File Overview

### Frontend Files
- **index.html** - Main landing page
- **student-dashboard.html** - Student view
- **admin-dashboard.html** - Admin view
- **style.css** - Landing page styles
- **dashboard.css** - Dashboard styles
- **script.js** - Main functionality
- **student-dashboard.js** - Student logic
- **admin-dashboard.js** - Admin logic

### Backend Files
- **server.js** - Express server & routes
- **firebase.js** - Firebase config
- **package.json** - Dependencies
- **.env** - Environment variables

---

## 🚀 Next Steps

1. **Test all features** - Click around, explore
2. **Check browser console** - Look for any errors
3. **Try API endpoints** - Use Postman/curl
4. **Customize design** - Edit CSS colors
5. **Add real Firebase** - Update credentials
6. **Deploy to production** - Use Netlify/Heroku

---

## 💡 Tips & Tricks

1. **Dev Tools**: Open browser DevTools (F12) to see console logs
2. **LocalStorage**: Open DevTools → Application → LocalStorage
3. **API Testing**: Use Postman for testing backend
4. **Live Reload**: Use `npm run dev` for auto-refresh
5. **Mobile Test**: Use DevTools device emulator

---

## 🎓 Learning Resources

- JavaScript: https://developer.mozilla.org/en-US/docs/Web/JavaScript
- Express: https://expressjs.com/
- Firebase: https://firebase.google.com/
- CSS Grid: https://css-tricks.com/snippets/css/complete-guide-grid/

---

**Everything set up? Start exploring! 🚀**

Questions? Check the main README.md file for more details.
