/**
 * Sukla Digital Academy - Single Page Application Engine
 * Handlers SPA routing, API fetch requests, plugins initialization, DRM player, and payment flows
 */

// ==================== APP STATE ====================
let currentUser = null;
let currentLandingCourses = [];
let currentStudentEnrollments = [];
let activeStudentTab = 'overview';
let activeAdminTab = 'overview';

// DRM Player states
let watchTime = 0;
let isPlaying = false;
let watchTimeInterval = null;
let watermarkInterval = null;
const MAX_WATCH_TIME = 5 * 60 * 60; // 5 hours in seconds

// Slider instances
let heroSwiper = null;
let testSwiper = null;

const API_URL = 'http://localhost:5001/api';

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    // Check localStorage for user session
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
    }

    // Set up SPA hash listener
    window.addEventListener('hashchange', handleRouting);
    
    // Initial routing
    handleRouting();

    // Setup global event handlers
    setupGlobalListeners();
});

// ==================== SPA ROUTER ====================
async function handleRouting() {
    const hash = window.location.hash || '#/';
    
    // Clean up video intervals when navigating away from lectures
    stopWatchTimeCounter();
    clearInterval(watermarkInterval);

    // Hide all views
    document.querySelectorAll('.app-view').forEach(view => {
        view.classList.add('hidden');
    });

    if (hash === '#/' || hash === '#/home' || hash === '') {
        // --- LANDING PAGE ---
        document.getElementById('landing-page-view').classList.remove('hidden');
        await loadLandingPageData();
        initSwiperSliders();
        initGSAPParallax();
    } else if (hash === '#/admin') {
        // --- ADMIN LOGIN ---
        if (currentUser && currentUser.role === 'admin') {
            window.location.hash = '#/admin-dashboard';
            return;
        }
        document.getElementById('admin-login-view').classList.remove('hidden');
    } else if (hash === '#/student-dashboard') {
        // --- STUDENT DASHBOARD ---
        if (!currentUser || currentUser.role !== 'student') {
            window.location.hash = '#/';
            return;
        }
        document.getElementById('student-dashboard-view').classList.remove('hidden');
        await loadStudentDashboardData();
    } else if (hash === '#/admin-dashboard') {
        // --- ADMIN DASHBOARD ---
        if (!currentUser || currentUser.role !== 'admin') {
            window.location.hash = '#/admin';
            return;
        }
        document.getElementById('admin-dashboard-view').classList.remove('hidden');
        await loadAdminDashboardData();
    } else {
        // Fallback
        window.location.hash = '#/';
    }

    // Refresh Lucide Icons for dynamic content
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

function navigateTo(hashPath) {
    if (hashPath === '/') {
        window.location.hash = '#/';
    } else {
        window.location.hash = hashPath;
    }
}

function toggleSidebar(type) {
    const sidebar = document.querySelector(`#${type}-dashboard-view .dashboard-sidebar`);
    const overlay = document.getElementById(`${type}-sidebar-overlay`);
    if (sidebar && overlay) {
        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
    }
}

function setupGlobalListeners() {
    // Escape key closes modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAuthModal();
            closeCourseDetailsModal();
            closeLightboxModal();
        }
    });

    // Landing nav scroll
    document.querySelectorAll('.nav-link').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#') && href.length > 1) {
                e.preventDefault();
                scrollToSection(href.substring(1));
            }
        });
    });
}

function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
    }
}

// ==================== THIRD-PARTY LIBRARY PLUGINS ====================
function initSwiperSliders() {
    // Destruct existing Swipers if any
    if (heroSwiper) heroSwiper.destroy(true, true);
    if (testSwiper) testSwiper.destroy(true, true);

    // Hero background fade swiper
    if (document.querySelector('.hero-swiper')) {
        heroSwiper = new Swiper('.hero-swiper', {
            effect: 'fade',
            crossFade: true,
            loop: true,
            speed: 1500,
            autoplay: {
                delay: 5000,
                disableOnInteraction: false,
            }
        });
    }

    // Testimonials card swiper
    if (document.querySelector('.test-swiper')) {
        testSwiper = new Swiper('.test-swiper', {
            effect: 'cards',
            grabCursor: true,
            loop: true,
            autoplay: {
                delay: 3500,
                disableOnInteraction: false,
            }
        });
    }
}

function initGSAPParallax() {
    if (window.gsap && window.innerWidth > 768) {
        const handleMouseMove = (e) => {
            const { clientX, clientY } = e;
            const moveX = (clientX - window.innerWidth / 2) * 0.04;
            const moveY = (clientY - window.innerHeight / 2) * 0.04;

            window.gsap.to('.floating-card', {
                x: moveX,
                y: moveY,
                duration: 1,
                ease: 'power2.out',
                stagger: 0.08
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        
        // Save cleanup on navigation
        window.currentParallaxListener = handleMouseMove;
    }
}

// ==================== API CONNECTION HELPER ====================
async function apiCall(endpoint, method = 'GET', body = null) {
    try {
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        const res = await fetch(`${API_URL}${endpoint}`, options);
        const data = await res.json();
        
        if (!res.ok) {
            throw new Error(data.message || `HTTP Error ${res.status}`);
        }
        return data;
    } catch (error) {
        console.error(`❌ API Error for ${endpoint}:`, error.message);
        throw error;
    }
}

// ==================== LANDING PAGE CONTROLLER ====================
async function loadLandingPageData() {
    try {
        const res = await apiCall('/courses');
        currentLandingCourses = res.data || [];
        renderLandingCourses();
    } catch (e) {
        console.error('Failed to load courses for landing page:', e);
        document.getElementById('landing-courses-grid').innerHTML = `
            <p class="text-secondary" style="grid-column: 1/-1; text-align: center;">Error loading programs. Please verify connection to the server.</p>
        `;
    }
}

function renderLandingCourses() {
    const grid = document.getElementById('landing-courses-grid');
    if (!grid) return;

    if (currentLandingCourses.length === 0) {
        grid.innerHTML = '<p class="text-secondary" style="grid-column: 1/-1; text-align: center;">No courses available at this time.</p>';
        return;
    }

    grid.innerHTML = currentLandingCourses.map((course, idx) => `
        <div class="course-card">
            <div class="course-card-image">
                <img src="${course.thumbnail || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=800'}" alt="${course.title}">
                <div class="course-image-overlay"></div>
            </div>
            
            <div class="course-card-body">
                <div class="course-tags-row">
                    <div class="course-tag orange">
                        <i data-lucide="clock"></i>
                        <span>${course.duration || '6 Months'}</span>
                    </div>
                    <div class="course-tag blue">
                        <i data-lucide="award"></i>
                        <span>Certified</span>
                    </div>
                </div>

                <h3 class="course-card-title">${course.title}</h3>
                <p class="course-card-desc">${course.description || ''}</p>
                
                <div class="course-support-row">
                    <i data-lucide="headset"></i>
                    <span>24/7 Live Mentor Support</span>
                </div>

                <div class="course-card-footer">
                    <div class="course-price-wrapper">
                        <span class="original-price">Rs. ${course.originalPrice || course.price * 2}</span>
                        <span class="current-price">Rs. ${course.price}</span>
                    </div>
                    <button class="btn-check-course" onclick="openCourseDetailsModal('${course.id}')">
                        Check Course <i data-lucide="arrow-right"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    if (window.lucide) {
        window.lucide.createIcons();
    }
}

// ==================== AUTHENTICATION FLOW ====================
let authModalMode = 'login'; // 'login' or 'signup'

function openAuthModal(mode) {
    authModalMode = mode;
    const modal = document.getElementById('authModal');
    const title = document.getElementById('authModalTitle');
    const nameWrapper = document.getElementById('signupNameWrapper');
    const phoneWrapper = document.getElementById('signupPhoneWrapper');
    const submitBtn = document.getElementById('authSubmitBtn');
    const toggleText = document.getElementById('authToggleText');
    const toggleBtn = document.getElementById('authToggleBtn');

    if (mode === 'signup') {
        title.textContent = 'Join the Elite';
        nameWrapper.classList.remove('hidden');
        phoneWrapper.classList.remove('hidden');
        submitBtn.textContent = 'Create Account';
        toggleText.textContent = 'Already a member? ';
        toggleBtn.textContent = 'Sign In';
    } else {
        title.textContent = 'Welcome Back';
        nameWrapper.classList.add('hidden');
        phoneWrapper.classList.add('hidden');
        submitBtn.textContent = 'Sign In';
        toggleText.textContent = 'New here? ';
        toggleBtn.textContent = 'Create Account';
    }

    document.getElementById('authForm').reset();
    modal.classList.remove('hidden');
}

function closeAuthModal() {
    document.getElementById('authModal').classList.add('hidden');
}

function toggleAuthModalMode() {
    authModalMode = authModalMode === 'login' ? 'signup' : 'login';
    openAuthModal(authModalMode);
}

async function handleAuthSubmit(event) {
    event.preventDefault();
    const email = document.getElementById('authEmail').value.trim();
    const password = document.getElementById('authPassword').value.trim();

    if (authModalMode === 'signup') {
        const name = document.getElementById('authName').value.trim();
        const phone = document.getElementById('authPhone').value.trim();

        if (!name || !email || !password) {
            alert('Please fill in name, email, and password.');
            return;
        }

        try {
            const res = await apiCall('/auth/register', 'POST', { name, email, phone, password, role: 'student' });
            if (res.success) {
                currentUser = res.user;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                closeAuthModal();
                navigateTo('/student-dashboard');
            }
        } catch (e) {
            alert(e.message || 'Registration failed');
        }
    } else {
        try {
            const res = await apiCall('/auth/login', 'POST', { email, password });
            if (res.success) {
                currentUser = res.user;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                closeAuthModal();
                if (currentUser.role === 'admin') {
                    navigateTo('/admin-dashboard');
                } else {
                    navigateTo('/student-dashboard');
                }
            }
        } catch (e) {
            alert(e.message || 'Invalid email or password');
        }
    }
}

// Admin authorized access
async function handleAdminLogin(event) {
    event.preventDefault();
    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value.trim();

    try {
        const res = await apiCall('/auth/login', 'POST', { email, password });
        if (res.success && res.user.role === 'admin') {
            currentUser = res.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            navigateTo('/admin-dashboard');
        } else {
            alert('Access Denied. Admin privileges required.');
        }
    } catch (e) {
        alert(e.message || 'Invalid admin credentials');
    }
}

function handleLogout() {
    const confirmed = confirm('Secure logout?');
    if (confirmed) {
        localStorage.removeItem('currentUser');
        currentUser = null;
        navigateTo('/');
    }
}

// ==================== COURSE DETAILS MODAL ====================
let detailedCourse = null;

function openCourseDetailsModal(courseId) {
    detailedCourse = currentLandingCourses.find(c => c.id === courseId);
    if (!detailedCourse) return;

    document.getElementById('courseDetailTitle').textContent = detailedCourse.title;
    document.getElementById('courseDetailDesc').textContent = detailedCourse.description || 'Master this program with comprehensive modules, projects, and career counseling.';
    document.getElementById('courseDetailDuration').textContent = detailedCourse.duration || '6 Months';
    document.getElementById('courseDetailPrice').textContent = `Rs. ${detailedCourse.price.toLocaleString()}`;
    document.getElementById('courseDetailOriginalPrice').textContent = `Rs. ${(detailedCourse.originalPrice || detailedCourse.price * 2).toLocaleString()}`;
    
    const imgSide = document.getElementById('courseDetailImage');
    imgSide.style.backgroundImage = `url('${detailedCourse.thumbnail || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=800"}')`;

    const enrollBtn = document.getElementById('courseDetailEnrollBtn');
    enrollBtn.onclick = () => startEnrollCheckout(detailedCourse);

    document.getElementById('courseDetailsModal').classList.remove('hidden');

    if (window.lucide) {
        window.lucide.createIcons();
    }
}

function closeCourseDetailsModal() {
    document.getElementById('courseDetailsModal').classList.add('hidden');
}

// ==================== SIMULATED STRIPE CHECKOUT ====================
function startEnrollCheckout(course) {
    closeCourseDetailsModal();
    
    if (!currentUser) {
        openAuthModal('signup');
        return;
    }

    if (currentUser.role === 'admin') {
        alert('Administrators cannot enroll in courses.');
        return;
    }

    // If student is already enrolled in this course title, alert
    const isEnrolled = currentStudentEnrollments.some(e => e.courseTitle === course.title);
    if (isEnrolled) {
        alert('You are already enrolled in this course.');
        return;
    }

    // Trigger Payment Processing Loader
    const loader = document.getElementById('paymentLoader');
    loader.classList.remove('hidden');

    // Step A: Payment processing loading state for 2 seconds
    setTimeout(() => {
        loader.classList.add('hidden');

        // Step B: Success overlay for 3 seconds
        const successModal = document.getElementById('paymentSuccessModal');
        successModal.classList.remove('hidden');

        setTimeout(async () => {
            successModal.classList.add('hidden');
            
            // Call API to create enrollment
            try {
                const res = await apiCall('/enrollments', 'POST', {
                    email: currentUser.email,
                    courseTitle: course.title
                });
                
                if (res.success) {
                    alert('Course enrollment unlocked successfully!');
                    navigateTo('/student-dashboard');
                    await loadStudentDashboardData();
                    switchStudentTab('overview');
                }
            } catch (e) {
                alert(e.message || 'Failed to save enrollment on backend.');
            }

        }, 2000);

    }, 2000);
}

// ==================== GALLERY LIGHTBOX ====================
function openLightbox(imgUrl, title, desc) {
    document.getElementById('lightboxImg').src = imgUrl;
    document.getElementById('lightboxTitle').textContent = title;
    document.getElementById('lightboxDesc').textContent = desc;
    document.getElementById('galleryLightboxModal').classList.remove('hidden');
}

function closeLightboxModal() {
    document.getElementById('galleryLightboxModal').classList.add('hidden');
}

// ==================== CONTACT FORM ====================
function handleContactSubmit(event) {
    event.preventDefault();
    alert('Thank you! Your inquiry has been received. We will call you soon.');
    document.getElementById('landingContactForm').reset();
}

// ==================== STUDENT DASHBOARD CONTROLLER ====================
async function loadStudentDashboardData() {
    try {
        // Fetch enrollments for current student
        const enrollRes = await apiCall(`/enrollments?email=${currentUser.email}`);
        currentStudentEnrollments = enrollRes.data || [];

        // Fetch watchTime and info updated
        const userRes = await apiCall(`/users/${currentUser.id}`);
        if (userRes.success) {
            currentUser = userRes.data;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        }

        // Render sections based on enrollment status
        updateStudentDashboardUI();
    } catch (e) {
        console.error('Failed to load student dashboard datasets:', e);
    }
}

function updateStudentDashboardUI() {
    const hasEnrollments = currentStudentEnrollments.length > 0;
    
    // Sidebar card info
    document.getElementById('studentSidebarName').textContent = currentUser.name;
    document.getElementById('studentAvatarLetter').textContent = currentUser.name.charAt(0).toUpperCase();

    // Lock/Unlock sidebar buttons based on course enrollment status
    const locks = ['live', 'recorded', 'assignments', 'notes', 'ai', 'certificates'];
    locks.forEach(id => {
        const btn = document.getElementById(`student-link-${id}`);
        const icon = btn.querySelector('.sidebar-lock-icon');
        if (hasEnrollments) {
            btn.classList.remove('disabled-link');
            if (icon) icon.classList.add('hidden');
        } else {
            btn.classList.add('disabled-link');
            if (icon) icon.classList.remove('hidden');
        }
    });

    // Render Stats and Widgets on Overview Tab
    if (hasEnrollments) {
        document.getElementById('student-locked-banner').classList.add('hidden');
        document.getElementById('student-stats-grid').classList.remove('hidden');
        document.getElementById('student-widgets-row').classList.remove('hidden');
        
        // Counter Values
        document.getElementById('studentStatCourses').textContent = currentStudentEnrollments.length;
        
        watchTime = currentUser.watchTime || 0;
        document.getElementById('studentStatWatchTime').textContent = formatWatchTime(watchTime);
        
        const hoursWatched = watchTime / 3600;
        const progressPercentage = Math.min(Math.round((hoursWatched / 5) * 100), 100);
        document.getElementById('studentStatProgress').textContent = `${progressPercentage}%`;
    } else {
        document.getElementById('student-locked-banner').classList.remove('hidden');
        document.getElementById('student-stats-grid').classList.add('hidden');
        document.getElementById('student-widgets-row').classList.add('hidden');
    }

    // Load tab-specific dynamic lists
    if (activeStudentTab === 'explore') {
        renderStudentExploreTab();
    } else if (activeStudentTab === 'notices') {
        renderStudentNoticesTab();
    } else if (activeStudentTab === 'billing') {
        renderStudentBillingTab();
    } else if (activeStudentTab === 'recorded') {
        renderStudentLecturesTab();
    } else if (['live', 'assignments', 'notes', 'ai', 'certificates'].includes(activeStudentTab)) {
        renderStudentGenericTab();
    }
}

function switchStudentTab(tabName) {
    const hasEnrollments = currentStudentEnrollments.length > 0;
    
    // Stop playing video on tab switch
    stopWatchTimeCounter();
    
    // Prevent locking bypass on click
    if (['live', 'recorded', 'assignments', 'notes', 'ai', 'certificates'].includes(tabName) && !hasEnrollments) {
        alert('Please enroll in a premium course to unlock this module.');
        return;
    }

    activeStudentTab = tabName;

    // Sidebar active indicator
    document.querySelectorAll('#student-dashboard-view .sidebar-link').forEach(btn => {
        btn.classList.remove('active');
    });
    const activeBtn = document.getElementById(`student-link-${tabName}`);
    if (activeBtn) activeBtn.classList.add('active');

    // Switch visible tab panel
    document.querySelectorAll('.student-tab-content').forEach(p => {
        p.classList.remove('active-tab');
    });

    const targetTabEl = document.getElementById(`student-tab-${tabName}`);
    if (targetTabEl) {
        targetTabEl.classList.add('active-tab');
    } else {
        // Generic tabs share student-tab-generic panel
        document.getElementById('student-tab-generic').classList.add('active-tab');
    }

    updateStudentDashboardUI();

    // Auto-close sidebar on mobile after choosing a tab
    const activeSidebar = document.querySelector('#student-dashboard-view .dashboard-sidebar.active');
    const activeOverlay = document.getElementById('student-sidebar-overlay');
    if (activeSidebar && activeOverlay) {
        activeSidebar.classList.remove('active');
        activeOverlay.classList.remove('active');
    }
}

async function renderStudentExploreTab() {
    const listEl = document.getElementById('student-courses-list');
    if (!listEl) return;
    
    try {
        const res = await apiCall('/courses');
        const allCourses = res.data || [];
        
        listEl.innerHTML = allCourses.map(course => {
            const enrolled = currentStudentEnrollments.some(e => e.courseTitle === course.title);
            return `
                <div class="course-item-dashboard">
                    ${enrolled ? `<span class="purchased-badge"><i data-lucide="check"></i> Purchased</span>` : ''}
                    <div class="course-dash-icon">
                        <i data-lucide="sparkles"></i>
                    </div>
                    <h4>${course.title}</h4>
                    <p>${course.description || ''}</p>
                    <div class="course-buy-row">
                        <span class="price">Rs. ${course.price.toLocaleString()}</span>
                        <button class="btn-buy-dash" ${enrolled ? 'disabled' : ''} onclick="buyCourseFromDash('${course.id}')">
                            ${enrolled ? 'Enrolled' : 'Buy Now'}
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        if (window.lucide) {
            window.lucide.createIcons();
        }
    } catch (e) {
        listEl.innerHTML = '<p class="text-secondary">Error loading courses.</p>';
    }
}

function buyCourseFromDash(courseId) {
    const course = currentLandingCourses.find(c => c.id === courseId);
    if (course) {
        startEnrollCheckout(course);
    }
}

async function renderStudentNoticesTab() {
    const noticesList = document.getElementById('studentNoticesList');
    if (!noticesList) return;

    try {
        const res = await apiCall('/notices');
        const notices = res.data || [];
        
        if (notices.length === 0) {
            noticesList.innerHTML = '<p class="text-secondary">No current announcements posted.</p>';
            return;
        }

        noticesList.innerHTML = notices.map(notice => `
            <div class="notice-card-dashboard">
                <div class="notice-dash-header">
                    <h4>${notice.title}</h4>
                    <span class="notice-dash-date">${new Date(notice.date || notice.createdAt).toLocaleDateString()}</span>
                </div>
                <p>${notice.content}</p>
            </div>
        `).join('');
    } catch (e) {
        noticesList.innerHTML = '<p class="text-secondary">Error fetching notices.</p>';
    }
}

function renderStudentBillingTab() {
    const tbody = document.getElementById('studentBillingTableBody');
    if (!tbody) return;

    if (currentStudentEnrollments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem;">No transaction receipts found.</td></tr>';
        return;
    }

    tbody.innerHTML = currentStudentEnrollments.map(enrollment => `
        <tr>
            <td style="font-weight: 700; color: #fff;">${enrollment.courseTitle}</td>
            <td>${new Date(enrollment.enrolledAt).toLocaleDateString()}</td>
            <td><span class="status-active" style="font-weight: 700; background: rgba(34,197,94,0.1); padding: 0.25rem 0.75rem; border-radius: 4px;">Success</span></td>
            <td><button class="invoice-download-btn" onclick="alert('Downloading invoice for: ${enrollment.courseTitle}')"><i data-lucide="download"></i> Invoice</button></td>
        </tr>
    `).join('');

    if (window.lucide) {
        window.lucide.createIcons();
    }
}

function renderStudentLecturesTab() {
    const hasEnrollments = currentStudentEnrollments.length > 0;
    
    const lockedEl = document.getElementById('student-recorded-locked');
    const unlockedEl = document.getElementById('student-recorded-unlocked');

    if (!hasEnrollments) {
        lockedEl.classList.remove('hidden');
        unlockedEl.classList.add('hidden');
        return;
    }

    lockedEl.classList.add('hidden');
    unlockedEl.classList.remove('hidden');

    // Reset video interactive states
    isPlaying = false;
    document.getElementById('play-icon-div').classList.remove('hidden');
    document.getElementById('pause-icon-div').classList.add('hidden');

    // Update remaining limit
    updateWatchTimeBadge();
    
    // Set up DRM Watermark Text (Student's email)
    const watermark = document.getElementById('playerWatermark');
    watermark.textContent = currentUser.email;

    // Trigger watermark float movements
    clearInterval(watermarkInterval);
    moveWatermarkRandomly();
    watermarkInterval = setInterval(moveWatermarkRandomly, 4000);
}

function renderStudentGenericTab() {
    const hasEnrollments = currentStudentEnrollments.length > 0;
    
    // Set headers
    const titleEl = document.getElementById('genericTabTitle');
    const lockedHeader = document.getElementById('genericTabLockedHeader');
    const unlockedHeader = document.getElementById('genericTabUnlockedHeader');
    
    titleEl.textContent = activeStudentTab.replace('-', ' ');
    lockedHeader.textContent = `${activeStudentTab.replace('-', ' ')} Locked`;
    unlockedHeader.textContent = `${activeStudentTab.replace('-', ' ')} Hub`;

    const lockedEl = document.getElementById('student-generic-locked');
    const unlockedEl = document.getElementById('student-generic-unlocked');

    if (hasEnrollments) {
        lockedEl.classList.add('hidden');
        unlockedEl.classList.remove('hidden');
    } else {
        lockedEl.classList.remove('hidden');
        unlockedEl.classList.add('hidden');
    }
}

// ==================== DRM VIDEO PLAYER ENGINE ====================
function toggleVideoPlayback() {
    if (watchTime >= MAX_WATCH_TIME) {
        lockVideoPlayer();
        return;
    }

    isPlaying = !isPlaying;

    const playDiv = document.getElementById('play-icon-div');
    const pauseDiv = document.getElementById('pause-icon-div');

    if (isPlaying) {
        playDiv.classList.add('hidden');
        pauseDiv.classList.remove('hidden');
        startWatchTimeCounter();
    } else {
        playDiv.classList.remove('hidden');
        pauseDiv.classList.add('hidden');
        stopWatchTimeCounter();
    }
}

function startWatchTimeCounter() {
    clearInterval(watchTimeInterval);
    
    let unsavedSeconds = 0;

    watchTimeInterval = setInterval(async () => {
        watchTime += 1;
        unsavedSeconds += 1;

        // Update UI
        updateWatchTimeBadge();

        // Anti-piracy check: Limit lock
        if (watchTime >= MAX_WATCH_TIME) {
            stopWatchTimeCounter();
            lockVideoPlayer();
            
            // Sync final limit lock to backend
            try {
                await apiCall(`/users/${currentUser.id}`, 'PUT', { watchTime: MAX_WATCH_TIME });
            } catch (e) {
                console.error(e);
            }
            return;
        }

        // Save progress to database every 5 seconds to minimize requests
        if (unsavedSeconds >= 5) {
            unsavedSeconds = 0;
            try {
                const res = await apiCall(`/users/${currentUser.id}`, 'PUT', { watchTime });
                if (res.success) {
                    currentUser = res.data;
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                }
            } catch (error) {
                console.error('Failed to sync watchTime background session:', error.message);
            }
        }
    }, 1000);
}

function stopWatchTimeCounter() {
    clearInterval(watchTimeInterval);
    isPlaying = false;
}

function updateWatchTimeBadge() {
    const badge = document.getElementById('watchLimitBadge');
    const remainingSpan = document.getElementById('watchLimitRemaining');

    if (watchTime >= MAX_WATCH_TIME) {
        badge.classList.add('limit-exceeded');
        remainingSpan.textContent = 'Limit Exceeded';
        return;
    }

    badge.classList.remove('limit-exceeded');
    const remainingSecs = MAX_WATCH_TIME - watchTime;
    remainingSpan.textContent = `${formatWatchTime(remainingSecs)} left`;
}

function lockVideoPlayer() {
    document.getElementById('video-playing-state').classList.add('hidden');
    document.getElementById('video-locked-state').classList.remove('hidden');
}

function moveWatermarkRandomly() {
    const watermark = document.getElementById('playerWatermark');
    const container = document.getElementById('drmPlayerContainer');
    if (!watermark || !container) return;

    const cWidth = container.clientWidth;
    const cHeight = container.clientHeight;
    
    const wWidth = watermark.clientWidth || 150;
    const wHeight = watermark.clientHeight || 40;

    // Subtract padding limits
    const maxX = cWidth - wWidth - 40;
    const maxY = cHeight - wHeight - 40;

    const randomX = Math.max(20, Math.floor(Math.random() * maxX));
    const randomY = Math.max(20, Math.floor(Math.random() * maxY));

    watermark.style.left = `${randomX}px`;
    watermark.style.top = `${randomY}px`;
}

function formatWatchTime(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// ==================== ADMIN DASHBOARD CONTROLLER ====================
async function loadAdminDashboardData() {
    try {
        // Fetch Admin stats counts
        const statsRes = await apiCall('/dashboard/stats');
        if (statsRes.success) {
            document.getElementById('adminStatStudents').textContent = statsRes.data.totalStudents;
            document.getElementById('adminStatRevenue').textContent = '₹' + statsRes.data.totalRevenue.toLocaleString();
            document.getElementById('adminStatCourses').textContent = statsRes.data.totalCourses;
        }

        // Fetch Recent Enrollments list
        const enrollRes = await apiCall('/enrollments');
        const enrollments = enrollRes.data || [];
        
        // Load Dynamic Tabs
        if (activeAdminTab === 'overview') {
            renderAdminRecentActivity(enrollments);
        } else if (activeAdminTab === 'courses') {
            await renderAdminCoursesTab();
        } else if (activeAdminTab === 'students') {
            await renderAdminStudentsTab();
        } else if (activeAdminTab === 'notices') {
            await renderAdminNoticesTab();
        }
    } catch (e) {
        console.error('Failed to load admin dataset stats:', e);
    }
}

function switchAdminTab(tabName) {
    activeAdminTab = tabName;

    // Sidebar active indicators
    document.querySelectorAll('#admin-dashboard-view .sidebar-link').forEach(btn => {
        btn.classList.remove('active');
    });
    const activeBtn = document.getElementById(`admin-link-${tabName}`);
    if (activeBtn) activeBtn.classList.add('active');

    // Switch panels
    document.querySelectorAll('.admin-tab-content').forEach(p => {
        p.classList.remove('active-tab');
    });

    const targetTabEl = document.getElementById(`admin-tab-${tabName}`);
    if (targetTabEl) {
        targetTabEl.classList.add('active-tab');
    } else {
        document.getElementById('admin-tab-generic').classList.add('active-tab');
        
        // update headers for generic placeholders
        document.getElementById('adminGenericTabTitle').textContent = tabName.replace('-', ' ');
        document.getElementById('adminGenericTabHeader').textContent = `${tabName.replace('-', ' ')} Module`;
    }

    loadAdminDashboardData();

    // Auto-close sidebar on mobile after choosing a tab
    const activeSidebar = document.querySelector('#admin-dashboard-view .dashboard-sidebar.active');
    const activeOverlay = document.getElementById('admin-sidebar-overlay');
    if (activeSidebar && activeOverlay) {
        activeSidebar.classList.remove('active');
        activeOverlay.classList.remove('active');
    }
}

function renderAdminRecentActivity(enrollments) {
    const tbody = document.getElementById('adminRecentEnrollmentsBody');
    if (!tbody) return;

    if (enrollments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem;">No recent enrollments recorded.</td></tr>';
        return;
    }

    // Sort enrollments descending by enrolledAt timestamp
    const sorted = enrollments.sort((a, b) => new Date(b.enrolledAt) - new Date(a.enrolledAt));

    tbody.innerHTML = sorted.slice(0, 5).map(e => `
        <tr>
            <td style="font-weight: 700; color: #fff;">${e.email}</td>
            <td>${e.courseTitle.substring(0, 30)}...</td>
            <td>${new Date(e.enrolledAt).toLocaleDateString()}</td>
            <td><span class="status-active" style="font-weight: 700; background: rgba(34,197,94,0.1); padding: 0.25rem 0.75rem; border-radius: 4px;">Success</span></td>
        </tr>
    `).join('');
}

async function renderAdminCoursesTab() {
    const grid = document.getElementById('adminCoursesGrid');
    if (!grid) return;

    try {
        const res = await apiCall('/courses');
        const courses = res.data || [];
        
        if (courses.length === 0) {
            grid.innerHTML = '<p class="text-secondary" style="grid-column: 1/-1;">No courses active. Use form above to create one.</p>';
            return;
        }

        grid.innerHTML = courses.map(c => `
            <div class="course-item-dashboard">
                <div class="course-dash-icon">
                    <i data-lucide="book-open"></i>
                </div>
                <h4>${c.title}</h4>
                <p>${c.description || ''}</p>
                <div class="course-buy-row">
                    <span class="price">₹${c.price.toLocaleString()}</span>
                    <button class="btn-delete-course" onclick="deleteCourseFromDash('${c.id}')">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </div>
        `).join('');

        if (window.lucide) {
            window.lucide.createIcons();
        }
    } catch (e) {
        grid.innerHTML = '<p class="text-secondary" style="grid-column: 1/-1;">Error loading course listings.</p>';
    }
}

// Collapsible Add Course form
function toggleAddCourseForm() {
    const container = document.getElementById('adminAddCourseFormContainer');
    container.classList.toggle('hidden');
    if (!container.classList.contains('hidden')) {
        container.scrollIntoView({ behavior: 'smooth' });
    }
}

async function handleCreateCourse(event) {
    event.preventDefault();
    const title = document.getElementById('newCourseTitle').value.trim();
    const mentor = document.getElementById('newCourseMentor').value.trim();
    const duration = document.getElementById('newCourseDuration').value.trim();
    const category = document.getElementById('newCourseCategory').value.trim();
    const price = Number(document.getElementById('newCoursePrice').value);
    const originalPrice = Number(document.getElementById('newCourseOriginalPrice').value) || price * 2;
    const desc = document.getElementById('newCourseDesc').value.trim();

    try {
        const res = await apiCall('/courses', 'POST', {
            title, mentor, duration, category, price, originalPrice, desc
        });

        if (res.success) {
            alert('Course created and published successfully!');
            document.getElementById('adminCreateCourseForm').reset();
            toggleAddCourseForm();
            loadAdminDashboardData();
        }
    } catch (e) {
        alert(e.message || 'Failed to create course');
    }
}

async function deleteCourseFromDash(courseId) {
    const confirmed = confirm('Are you sure you want to permanently delete this course?');
    if (!confirmed) return;

    try {
        const res = await apiCall(`/courses/${courseId}`, 'DELETE');
        if (res.success) {
            alert('Course deleted successfully.');
            loadAdminDashboardData();
        }
    } catch (e) {
        alert(e.message || 'Failed to delete course');
    }
}

async function renderAdminStudentsTab() {
    const tbody = document.getElementById('adminStudentsTableBody');
    if (!tbody) return;

    try {
        const res = await apiCall('/users');
        const students = res.data || [];
        
        if (students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem;">No students registered.</td></tr>';
            return;
        }

        tbody.innerHTML = students.map(s => `
            <tr>
                <td style="font-weight: 700; color: #fff;">${s.name}</td>
                <td>${s.email}</td>
                <td>${s.phone || '-'}</td>
                <td><span class="status-active" style="font-weight: 700; background: rgba(34,197,94,0.1); padding: 0.25rem 0.75rem; border-radius: 4px;">Active</span></td>
            </tr>
        `).join('');
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: #ef4444;">Error fetching student database list.</td></tr>';
    }
}

async function renderAdminNoticesTab() {
    const container = document.getElementById('adminRecentNoticesList');
    if (!container) return;

    try {
        const res = await apiCall('/notices');
        const notices = res.data || [];
        
        if (notices.length === 0) {
            container.innerHTML = '<p class="text-secondary">No notices broadcasted yet.</p>';
            return;
        }

        container.innerHTML = notices.map(n => `
            <div class="notice-card-dashboard" style="padding: 1.25rem;">
                <div class="notice-dash-header">
                    <h4 style="font-size: 0.95rem;">${n.title}</h4>
                    <span class="notice-dash-date" style="font-size: 0.65rem;">${new Date(n.date || n.createdAt).toLocaleDateString()}</span>
                </div>
                <p style="font-size: 0.8rem; margin-top: 0.5rem;">${n.content}</p>
            </div>
        `).join('');
    } catch (e) {
        container.innerHTML = '<p class="text-secondary">Error loading broadcasts.</p>';
    }
}

async function handlePostNotice(event) {
    event.preventDefault();
    const title = document.getElementById('noticeSubject').value.trim();
    const content = document.getElementById('noticeBody').value.trim();

    try {
        const res = await apiCall('/notices', 'POST', {
            title, content, author: 'Super Admin'
        });

        if (res.success) {
            alert('Notice broadcasted to all students!');
            document.getElementById('adminNoticeForm').reset();
            loadAdminDashboardData();
        }
    } catch (e) {
        alert(e.message || 'Failed to broadcast announcement');
    }
}
