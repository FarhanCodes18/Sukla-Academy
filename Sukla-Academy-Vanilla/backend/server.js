/**
 * Sukla Digital Academy - Express Server
 * Handles routing, API endpoints, data seeding, and Firebase integrations
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const dbHelper = require('./firebase');

const app = express();
const PORT = process.env.PORT || 5000;

// ==================== MIDDLEWARE ====================
app.use(cors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// ==================== DATABASE SEEDER ====================
async function seedDatabase() {
    try {
        console.log('🔄 Checking database seeding requirements...');
        
        // Seed default users if they don't exist
        const adminUser = await dbHelper.getUserByEmail('fq10826@gmail.com');
        if (!adminUser) {
            console.log('🌱 Seeding admin user: fq10826@gmail.com');
            await dbHelper.createUser({
                name: 'Ajay Sir',
                email: 'fq10826@gmail.com',
                password: '2008',
                phone: '+91 9406700991',
                role: 'admin'
            });
        } else {
            // Update admin credentials in case password changed
            await dbHelper.updateDocument('users', adminUser.id, {
                password: '2008',
                role: 'admin'
            });
        }

        const studentUser = await dbHelper.getUserByEmail('student@sukla.com');
        if (!studentUser) {
            console.log('🌱 Seeding demo student: student@sukla.com');
            await dbHelper.createUser({
                name: 'Rahul Singh',
                email: 'student@sukla.com',
                password: 'password',
                phone: '+91 9999999999',
                role: 'student'
            });
        }

        // Seed default courses if empty
        const courses = await dbHelper.getAllCourses();
        if (courses.length === 0) {
            console.log('🌱 Seeding default courses...');
            const defaultCourses = [
                {
                    title: '3.0 Job Ready AI Powered Cohort: Web Dev + DSA + Gen-AI',
                    description: 'Build real scalable products used by thousands of users. Learn AI engineering, full stack development, DevOps, and more.',
                    price: 8999,
                    originalPrice: 17998,
                    duration: '7 Months',
                    instructor: 'Ajay Sir',
                    thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=800'
                },
                {
                    title: 'Data Science & Machine Learning Pro',
                    description: 'Master Python, Pandas, TensorFlow, and deploy real machine learning models in production.',
                    price: 7999,
                    originalPrice: 15998,
                    duration: '6 Months',
                    instructor: 'Data Team',
                    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800'
                },
                {
                    title: 'UI/UX & Graphic Design Bootcamp',
                    description: 'Create stunning user interfaces and experiences using Figma, Adobe XD, and Framer.',
                    price: 5999,
                    originalPrice: 11998,
                    duration: '4 Months',
                    instructor: 'Design Team',
                    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=800'
                }
            ];

            for (const c of defaultCourses) {
                await dbHelper.createCourse(c);
            }
        }

        // Seed default notices if empty
        const notices = await dbHelper.getAllNotices();
        if (notices.length === 0) {
            console.log('🌱 Seeding default notice...');
            await dbHelper.createNotice({
                title: 'Welcome to Academy',
                content: 'Platform is live now.',
                author: 'Admin'
            });
        }
        
        console.log('✅ Database check and seeding completed.');
    } catch (e) {
        console.error('❌ Database seeding error:', e.message);
    }
}

// ==================== HEALTH CHECK ====================
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Backend is running',
        mode: dbHelper.isMockMode ? 'Mock (JSON File)' : 'Firebase Firestore',
        timestamp: new Date().toISOString()
    });
});

// ==================== AUTH ROUTES ====================

/**
 * POST /api/auth/register
 */
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, phone, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email, and password are required'
            });
        }

        // Check if user already exists
        const existingUser = await dbHelper.getUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered'
            });
        }

        // Create user
        const userId = await dbHelper.createUser({
            name,
            email,
            phone,
            password,
            role: role || 'student',
            watchTime: 0
        });

        const createdUser = await dbHelper.getDocument('users', userId);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            user: {
                id: createdUser.id,
                name: createdUser.name,
                email: createdUser.email,
                phone: createdUser.phone,
                role: createdUser.role,
                watchTime: createdUser.watchTime
            }
        });
    } catch (error) {
        console.error('Registration API error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: error.message
        });
    }
});

/**
 * POST /api/auth/login
 */
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const user = await dbHelper.getUserByEmail(email);
        if (!user || user.password !== password) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        res.json({
            success: true,
            message: 'Login successful',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                watchTime: user.watchTime || 0
            }
        });
    } catch (error) {
        console.error('Login API error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: error.message
        });
    }
});

// ==================== USER ROUTES ====================

/**
 * GET /api/users
 * Returns list of students (admin only)
 */
app.get('/api/users', async (req, res) => {
    try {
        const users = await dbHelper.getAllDocuments('users');
        const students = users.filter(u => u.role === 'student');
        res.json({
            success: true,
            data: students
        });
    } catch (error) {
        console.error('Get users API error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch users',
            error: error.message
        });
    }
});

/**
 * GET /api/users/:id
 */
app.get('/api/users/:id', async (req, res) => {
    try {
        const user = await dbHelper.getDocument('users', req.params.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch user',
            error: error.message
        });
    }
});

/**
 * PUT /api/users/:id
 * Updates profile fields (e.g. watchTime)
 */
app.put('/api/users/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        const updateData = req.body;
        
        const success = await dbHelper.updateDocument('users', userId, updateData);
        if (!success) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const updatedUser = await dbHelper.getDocument('users', userId);
        res.json({
            success: true,
            message: 'User profile updated successfully',
            data: updatedUser
        });
    } catch (error) {
        console.error('Update user API error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update profile',
            error: error.message
        });
    }
});

// ==================== COURSE ROUTES ====================

/**
 * GET /api/courses
 */
app.get('/api/courses', async (req, res) => {
    try {
        const courses = await dbHelper.getAllCourses();
        res.json({
            success: true,
            data: courses
        });
    } catch (error) {
        console.error('Get courses API error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch courses',
            error: error.message
        });
    }
});

/**
 * POST /api/courses
 */
app.post('/api/courses', async (req, res) => {
    try {
        const { title, desc, price, originalPrice, duration, mentor, category, tags } = req.body;

        if (!title || !price || !duration) {
            return res.status(400).json({
                success: false,
                message: 'Course title, price, and duration are required'
            });
        }

        const courseId = await dbHelper.createCourse({
            title,
            description: desc,
            price,
            originalPrice,
            duration,
            instructor: mentor || 'Ajay Sir'
        });

        const createdCourse = await dbHelper.getDocument('courses', courseId);
        res.status(201).json({
            success: true,
            message: 'Course created successfully',
            data: createdCourse
        });
    } catch (error) {
        console.error('Create course API error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create course',
            error: error.message
        });
    }
});

/**
 * DELETE /api/courses/:id
 */
app.delete('/api/courses/:id', async (req, res) => {
    try {
        const success = await dbHelper.deleteDocument('courses', req.params.id);
        if (!success) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }
        res.json({
            success: true,
            message: 'Course deleted successfully'
        });
    } catch (error) {
        console.error('Delete course API error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete course',
            error: error.message
        });
    }
});

// ==================== ENROLLMENT ROUTES ====================

/**
 * GET /api/enrollments
 * Filter by email if present, otherwise returns all
 */
app.get('/api/enrollments', async (req, res) => {
    try {
        const { email } = req.query;
        let enrollments;
        if (email) {
            enrollments = await dbHelper.getUserEnrollments(email);
        } else {
            enrollments = await dbHelper.getAllDocuments('enrollments');
        }
        res.json({
            success: true,
            data: enrollments
        });
    } catch (error) {
        console.error('Get enrollments API error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch enrollments',
            error: error.message
        });
    }
});

/**
 * POST /api/enrollments
 */
app.post('/api/enrollments', async (req, res) => {
    try {
        const { email, courseTitle } = req.body;

        if (!email || !courseTitle) {
            return res.status(400).json({
                success: false,
                message: 'User email and course title are required'
            });
        }

        // Check if enrollment already exists
        const existingEnrollments = await dbHelper.getUserEnrollments(email);
        const alreadyEnrolled = existingEnrollments.some(e => e.courseTitle === courseTitle);
        if (alreadyEnrolled) {
            return res.status(400).json({
                success: false,
                message: 'Already enrolled in this course'
            });
        }

        const enrollmentId = await dbHelper.createEnrollment(email, courseTitle);
        const createdEnrollment = await dbHelper.getDocument('enrollments', enrollmentId);

        res.status(201).json({
            success: true,
            message: 'Enrollment successful',
            data: createdEnrollment
        });
    } catch (error) {
        console.error('Enrollment API error:', error);
        res.status(500).json({
            success: false,
            message: 'Enrollment failed',
            error: error.message
        });
    }
});

// ==================== NOTICE ROUTES ====================

/**
 * GET /api/notices
 */
app.get('/api/notices', async (req, res) => {
    try {
        const notices = await dbHelper.getAllNotices();
        res.json({
            success: true,
            data: notices
        });
    } catch (error) {
        console.error('Get notices API error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch notices',
            error: error.message
        });
    }
});

/**
 * POST /api/notices
 */
app.post('/api/notices', async (req, res) => {
    try {
        const { title, content, author } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                success: false,
                message: 'Notice title and content are required'
            });
        }

        const noticeId = await dbHelper.createNotice({
            title,
            content,
            author: author || 'Admin'
        });

        const createdNotice = await dbHelper.getDocument('notices', noticeId);
        res.status(201).json({
            success: true,
            message: 'Notice created and broadcasted successfully',
            data: createdNotice
        });
    } catch (error) {
        console.error('Create notice API error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create notice',
            error: error.message
        });
    }
});

// ==================== DASHBOARD ROUTES ====================

/**
 * GET /api/dashboard/stats
 * Calculated dynamically using database collections
 */
app.get('/api/dashboard/stats', async (req, res) => {
    try {
        const allUsers = await dbHelper.getAllDocuments('users');
        const students = allUsers.filter(u => u.role === 'student');
        
        const courses = await dbHelper.getAllCourses();
        const enrollments = await dbHelper.getAllDocuments('enrollments');

        // Course prices mapping for dynamic revenue calculation
        const coursePrices = {};
        courses.forEach(c => {
            coursePrices[c.title] = Number(c.price);
        });

        // Sum up enrollments dynamically
        let totalRevenue = 0;
        enrollments.forEach(e => {
            const price = coursePrices[e.courseTitle] || 8999; // fallback default
            totalRevenue += price;
        });

        res.json({
            success: true,
            data: {
                totalStudents: students.length,
                totalRevenue: totalRevenue,
                totalCourses: courses.length,
                totalEnrollments: enrollments.length
            }
        });
    } catch (error) {
        console.error('Get stats API error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to calculate stats',
            error: error.message
        });
    }
});

// ==================== CATCH-ALL ====================
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found',
        path: req.path
    });
});

// ==================== SERVER START ====================
app.listen(PORT, async () => {
    console.log(`
    ╔════════════════════════════════════════════════╗
    ║   Sukla Digital Academy - Backend Server       ║
    ║   Server running on: http://localhost:${PORT}     ║
    ║   Mode: ${dbHelper.isMockMode ? 'MOCK (Local JSON)' : 'FIREBASE (Firestore)'}        ║
    ╚════════════════════════════════════════════════╝
    `);
    
    // Seed default databases
    await seedDatabase();
});

module.exports = app;
