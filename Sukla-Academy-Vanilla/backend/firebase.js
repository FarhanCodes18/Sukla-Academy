/**
 * Sukla Digital Academy - Firebase & Mock DB Configuration
 * Wraps Firebase Firestore database connections and provides a local JSON fallback.
 */

const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

let db = null;
let isMockMode = true;

// Define Mock Database setup
const MOCK_DB_FILE = path.join(__dirname, 'mock_db.json');

// Default initial data for local testing
const DEFAULT_MOCK_DATA = {
    users: [
        { id: 'admin-1', name: 'Ajay Sir', email: 'fq10826@gmail.com', password: '2008', role: 'admin', isActive: true, createdAt: new Date().toISOString() },
        { id: 'student-1', name: 'Rahul Singh', email: 'student@sukla.com', password: 'password', role: 'student', isActive: true, createdAt: new Date().toISOString() }
    ],
    courses: [
        {
            id: 'course-1',
            title: '3.0 Job Ready AI Powered Cohort: Web Dev + DSA + Gen-AI',
            description: 'Build real scalable products used by thousands of users. Learn AI engineering, full stack development, DevOps, and more.',
            price: 8999,
            originalPrice: 17998,
            duration: '7 Months',
            instructor: 'Ajay Sir',
            thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=800',
            isActive: true,
            createdAt: new Date().toISOString()
        },
        {
            id: 'course-2',
            title: 'Data Science & Machine Learning Pro',
            description: 'Master Python, Pandas, TensorFlow, and deploy real machine learning models in production.',
            price: 7999,
            originalPrice: 15998,
            duration: '6 Months',
            instructor: 'Data Team',
            thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800',
            isActive: true,
            createdAt: new Date().toISOString()
        },
        {
            id: 'course-3',
            title: 'UI/UX & Graphic Design Bootcamp',
            description: 'Create stunning user interfaces and experiences using Figma, Adobe XD, and Framer.',
            price: 5999,
            originalPrice: 11998,
            duration: '4 Months',
            instructor: 'Design Team',
            thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=800',
            isActive: true,
            createdAt: new Date().toISOString()
        }
    ],
    enrollments: [],
    notices: [
        { id: 'notice-1', title: 'Welcome to Academy', content: 'Platform is live now.', author: 'Admin', date: new Date().toISOString(), createdAt: new Date().toISOString() }
    ]
};

// Read local mock JSON
function readMockDB() {
    try {
        if (!fs.existsSync(MOCK_DB_FILE)) {
            fs.writeFileSync(MOCK_DB_FILE, JSON.stringify(DEFAULT_MOCK_DATA, null, 2));
            return DEFAULT_MOCK_DATA;
        }
        const fileContent = fs.readFileSync(MOCK_DB_FILE, 'utf8');
        return JSON.parse(fileContent);
    } catch (error) {
        console.error('❌ Error reading mock database file:', error.message);
        return DEFAULT_MOCK_DATA;
    }
}

// Write local mock JSON
function writeMockDB(data) {
    try {
        fs.writeFileSync(MOCK_DB_FILE, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('❌ Error writing to mock database file:', error.message);
    }
}

// Initialize Firebase Admin SDK if service account exists
try {
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        let serviceAccount;
        try {
            serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
        } catch (e) {
            // If it's a file path rather than stringified JSON
            serviceAccount = require(path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT));
        }

        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
            databaseURL: process.env.FIREBASE_DATABASE_URL
        });
        db = admin.firestore();
        isMockMode = false;
        console.log('✅ Firebase Admin SDK initialized successfully.');
    } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        admin.initializeApp({
            credential: admin.credential.applicationDefault(),
            databaseURL: process.env.FIREBASE_DATABASE_URL
        });
        db = admin.firestore();
        isMockMode = false;
        console.log('✅ Firebase Admin SDK initialized via Application Default Credentials.');
    } else {
        console.warn('⚠️ Firebase credentials not configured. Falling back to mock database (JSON file).');
    }
} catch (error) {
    console.error('❌ Firebase initialization failed. Falling back to mock database (JSON file). Error:', error.message);
}

// Helper to convert Firestore timestamps to string dates
function convertTimestamps(obj) {
    if (!obj) return obj;
    const newObj = { ...obj };
    for (const key in newObj) {
        if (newObj[key] && typeof newObj[key].toDate === 'function') {
            newObj[key] = newObj[key].toDate().toISOString();
        }
    }
    return newObj;
}

// ==================== DATABASE HELPER FUNCTIONS ====================

/**
 * Add document
 */
async function addDocument(collectionName, data) {
    if (isMockMode) {
        const dbData = readMockDB();
        const id = collectionName.slice(0, -1) + '-' + Date.now();
        const doc = { id, ...data, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
        if (!dbData[collectionName]) dbData[collectionName] = [];
        dbData[collectionName].push(doc);
        writeMockDB(dbData);
        return id;
    } else {
        const docRef = await db.collection(collectionName).add({
            ...data,
            createdAt: admin.firestore.Timestamp.now(),
            updatedAt: admin.firestore.Timestamp.now()
        });
        return docRef.id;
    }
}

/**
 * Get document
 */
async function getDocument(collectionName, docId) {
    if (isMockMode) {
        const dbData = readMockDB();
        const docs = dbData[collectionName] || [];
        const doc = docs.find(d => d.id === docId);
        return doc || null;
    } else {
        const doc = await db.collection(collectionName).doc(docId).get();
        if (doc.exists) {
            return convertTimestamps({ id: doc.id, ...doc.data() });
        }
        return null;
    }
}

/**
 * Get all documents
 */
async function getAllDocuments(collectionName) {
    if (isMockMode) {
        const dbData = readMockDB();
        return dbData[collectionName] || [];
    } else {
        const snapshot = await db.collection(collectionName).get();
        const docs = [];
        snapshot.forEach(doc => {
            docs.push(convertTimestamps({ id: doc.id, ...doc.data() }));
        });
        return docs;
    }
}

/**
 * Update document
 */
async function updateDocument(collectionName, docId, data) {
    if (isMockMode) {
        const dbData = readMockDB();
        const docs = dbData[collectionName] || [];
        const index = docs.findIndex(d => d.id === docId);
        if (index > -1) {
            docs[index] = { ...docs[index], ...data, updatedAt: new Date().toISOString() };
            writeMockDB(dbData);
            return true;
        }
        return false;
    } else {
        await db.collection(collectionName).doc(docId).update({
            ...data,
            updatedAt: admin.firestore.Timestamp.now()
        });
        return true;
    }
}

/**
 * Delete document
 */
async function deleteDocument(collectionName, docId) {
    if (isMockMode) {
        const dbData = readMockDB();
        const docs = dbData[collectionName] || [];
        dbData[collectionName] = docs.filter(d => d.id !== docId);
        writeMockDB(dbData);
        return true;
    } else {
        await db.collection(collectionName).doc(docId).delete();
        return true;
    }
}

/**
 * Query documents
 */
async function queryDocuments(collectionName, filters = []) {
    if (isMockMode) {
        const dbData = readMockDB();
        let docs = dbData[collectionName] || [];
        // Apply filters locally
        filters.forEach(filter => {
            const [field, operator, value] = filter;
            docs = docs.filter(doc => {
                const docVal = doc[field];
                if (operator === '==') return docVal === value;
                if (operator === '!=') return docVal !== value;
                if (operator === 'array-contains') return Array.isArray(docVal) && docVal.includes(value);
                return true;
            });
        });
        return docs;
    } else {
        let query = db.collection(collectionName);
        filters.forEach(filter => {
            const [field, operator, value] = filter;
            query = query.where(field, operator, value);
        });
        const snapshot = await query.get();
        const docs = [];
        snapshot.forEach(doc => {
            docs.push(convertTimestamps({ id: doc.id, ...doc.data() }));
        });
        return docs;
    }
}

// ==================== SPECIFIC WRAPPERS ====================

async function createUser(userData) {
    return addDocument('users', {
        name: userData.name,
        email: userData.email,
        phone: userData.phone || null,
        password: userData.password,
        role: userData.role || 'student',
        watchTime: userData.watchTime || 0,
        createdAt: new Date().toISOString()
    });
}

async function getUserByEmail(email) {
    const results = await queryDocuments('users', [['email', '==', email]]);
    return results.length > 0 ? results[0] : null;
}

async function createCourse(courseData) {
    return addDocument('courses', {
        title: courseData.title,
        description: courseData.description,
        price: Number(courseData.price),
        originalPrice: Number(courseData.originalPrice || courseData.price * 2),
        duration: courseData.duration,
        instructor: courseData.instructor || 'Ajay Sir',
        thumbnail: courseData.thumbnail || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=800',
        isActive: true
    });
}

async function getAllCourses() {
    return getAllDocuments('courses');
}

async function createEnrollment(email, courseTitle) {
    return addDocument('enrollments', {
        email,
        courseTitle,
        enrolledAt: new Date().toISOString()
    });
}

async function getUserEnrollments(email) {
    return queryDocuments('enrollments', [['email', '==', email]]);
}

async function createNotice(noticeData) {
    return addDocument('notices', {
        title: noticeData.title,
        content: noticeData.content,
        author: noticeData.author || 'Admin',
        date: new Date().toISOString()
    });
}

async function getAllNotices() {
    const notices = await getAllDocuments('notices');
    // Sort notices by date descending
    return notices.sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));
}

module.exports = {
    isMockMode,
    addDocument,
    getDocument,
    getAllDocuments,
    updateDocument,
    deleteDocument,
    queryDocuments,
    createUser,
    getUserByEmail,
    createCourse,
    getAllCourses,
    createEnrollment,
    getUserEnrollments,
    createNotice,
    getAllNotices
};
