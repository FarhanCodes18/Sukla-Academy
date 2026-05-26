# Sukla Digital Academy - Vanilla JavaScript Version

A complete conversion of the Sukla Digital Academy React project to pure HTML, CSS, and JavaScript, with an Express.js backend and Firebase Firestore integration.

## 📁 Project Structure

```
Sukla-Academy-Vanilla/
├── frontend/
│   ├── index.html              # Landing page
│   ├── student-dashboard.html  # Student dashboard
│   ├── admin-dashboard.html    # Admin dashboard
│   ├── style.css              # Main styles (landing page & auth)
│   ├── dashboard.css          # Dashboard styles
│   ├── script.js              # Main JavaScript (auth & utilities)
│   ├── student-dashboard.js   # Student dashboard logic
│   └── admin-dashboard.js     # Admin dashboard logic
│
└── backend/
    ├── server.js              # Express.js server
    ├── firebase.js            # Firebase configuration & helpers
    ├── package.json           # Dependencies
    ├── .env                   # Environment variables
    └── README.md              # Backend documentation
```

## 🚀 Features

### Frontend (Vanilla HTML/CSS/JS)
- ✅ Responsive landing page with hero section
- ✅ Course showcase with enrollment system
- ✅ User authentication (signup/login)
- ✅ Student dashboard with course management
- ✅ Admin dashboard with content management
- ✅ Notice board system
- ✅ Progress tracking
- ✅ LocalStorage-based data persistence
- ✅ Mobile-friendly design
- ✅ Smooth animations and transitions

### Backend (Express.js + Firebase)
- ✅ RESTful API endpoints
- ✅ Firebase Firestore integration
- ✅ User management
- ✅ Course management
- ✅ Enrollment system
- ✅ Notice system
- ✅ Dashboard statistics
- ✅ CORS enabled
- ✅ Error handling

## 💻 Installation & Setup

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Open in browser**
   - Simply open `index.html` in your web browser
   - Or use a local server:
   ```bash
   # Using Python 3
   python -m http.server 8000
   
   # Using Node.js (with http-server)
   npx http-server
   ```

3. **Access the application**
   - Landing Page: http://localhost:8000
   - No build process required!

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   - Edit `.env` file with your settings
   - For Firebase: Add your Firebase service account credentials

4. **Start the server**
   ```bash
   # Development with auto-reload
   npm run dev
   
   # Production
   npm start
   ```

5. **Access the API**
   - Health Check: http://localhost:5000/health
   - API Base: http://localhost:5000/api

## 🔐 Default Credentials

### Admin Account
- **Email:** fq10826@gmail.com
- **Password:** 2008

### Student Account (Demo)
- **Email:** student@sukla.com
- **Password:** password

## 📖 Usage Guide

### Landing Page
1. Click "Enroll Now" or "Start Learning Today"
2. Choose between signup or login
3. Enter your credentials

### Student Dashboard
1. View enrolled courses
2. Check progress and watch time
3. View announcements
4. Browse available courses to enroll
5. Access profile information

### Admin Dashboard
1. View statistics (students, courses, revenue)
2. Manage students list
3. Add/delete courses
4. Post notices and announcements
5. View admin profile

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Users
- `GET /api/users` - Get all users (admin)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user profile

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course by ID
- `POST /api/courses` - Create course (admin)
- `PUT /api/courses/:id` - Update course (admin)
- `DELETE /api/courses/:id` - Delete course (admin)

### Enrollments
- `GET /api/enrollments` - Get enrollments
- `POST /api/enrollments` - Create enrollment

### Notices
- `GET /api/notices` - Get all notices
- `POST /api/notices` - Create notice (admin)

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics (admin)

## 💾 Data Persistence

### Frontend (LocalStorage)
- User accounts stored in `users` key
- Enrollments stored in `purchasedCourses` key
- Notices stored in `notices` key
- Watch time tracked per user

### Backend (Firebase Firestore)
- Real-time database for production
- Collections: users, courses, enrollments, notices, assignments, submissions
- Automatic timestamps for all documents

## 🎨 Design Features

### Colors & Styling
- Dark theme (background: #020202)
- Blue & Purple gradient accents
- Glass-morphism effects
- Responsive grid layouts

### Animations
- Smooth fade-in transitions
- Hover effects on interactive elements
- Blob animations for backgrounds
- Progress bar animations

### Responsive Breakpoints
- Desktop: 1024px+
- Tablet: 768px - 1023px
- Mobile: Below 768px

## 🔧 Configuration

### Environment Variables (.env)
```env
PORT=5000
NODE_ENV=development
FIREBASE_PROJECT_ID=sukla-academy-demo
CORS_ORIGIN=*
```

### Firebase Setup
1. Create Firebase project
2. Enable Firestore database
3. Download service account credentials
4. Add credentials to `.env` or use `credentials.json`

## 📱 Mobile Responsiveness

- Sidebar collapses on mobile
- Hamburger menu for navigation
- Touch-friendly buttons and inputs
- Optimized layout for small screens
- Mobile-first CSS approach

## 🚀 Deployment

### Frontend (Netlify/Vercel/GitHub Pages)
```bash
# Just upload the frontend folder
# No build process needed!
```

### Backend (Heroku/Railway/Render)
```bash
# 1. Push to git repository
# 2. Connect to deployment platform
# 3. Set environment variables
# 4. Deploy!
```

## 📝 Code Documentation

### Frontend JavaScript
- `script.js`: Core functionality (auth, storage, API calls)
- `student-dashboard.js`: Student-specific features
- `admin-dashboard.js`: Admin-specific features

### Backend
- `server.js`: Express routes and middleware
- `firebase.js`: Firestore helper functions

## 🐛 Troubleshooting

### CORS Issues
- Make sure backend is running
- Check CORS_ORIGIN in `.env`
- Verify frontend URL matches CORS settings

### Firebase Connection Issues
- Check Firebase credentials in `.env`
- Verify Firebase project is active
- Ensure Firestore database is created

### LocalStorage Not Working
- Check browser privacy settings
- Ensure LocalStorage is enabled
- Clear browser cache if needed

## 📚 Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Express.js Guide](https://expressjs.com/)
- [MDN Web Docs](https://developer.mozilla.org/)
- [CSS Tricks](https://css-tricks.com/)

## 📄 License

This project is provided as-is for educational purposes.

## 👥 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation
3. Check browser console for errors
4. Verify all environment variables are set

## ✨ Future Enhancements

- [ ] Real-time notifications
- [ ] Video streaming
- [ ] Payment gateway integration
- [ ] Advanced analytics
- [ ] Email notifications
- [ ] Social features
- [ ] Mobile app version
- [ ] Progressive Web App (PWA)

---

**Created:** May 2024  
**Version:** 1.0.0  
**Author:** Sukla Digital Academy
