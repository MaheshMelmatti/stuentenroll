// Enhanced CSE Courses data with descriptions
const cseSubjects = [
    { 
        id: 1, 
        name: "Data Structures & Algorithms", 
        code: "CSE201", 
        credits: 4,
        description: "Fundamental data structures and algorithmic techniques for efficient problem solving."
    },
    { 
        id: 2, 
        name: "Database Management Systems", 
        code: "CSE301", 
        credits: 4,
        description: "Design and implementation of database systems, SQL, and data modeling concepts."
    },
    { 
        id: 3, 
        name: "Computer Networks", 
        code: "CSE401", 
        credits: 3,
        description: "Network protocols, architecture, and distributed systems fundamentals."
    },
    { 
        id: 4, 
        name: "Operating Systems", 
        code: "CSE501", 
        credits: 4,
        description: "Process management, memory allocation, and system-level programming concepts."
    },
    { 
        id: 5, 
        name: "Software Engineering", 
        code: "CSE601", 
        credits: 3,
        description: "Software development lifecycle, design patterns, and project management."
    },
    { 
        id: 6, 
        name: "Machine Learning", 
        code: "CSE701", 
        credits: 4,
        description: "Introduction to ML algorithms, statistical learning, and data analysis techniques."
    }
];

// Check current page and initialize accordingly
if (window.location.pathname.includes('courses.html')) {
    initCoursesPage();
} else {
    initLoginPage();
}

function initLoginPage() {
    const form = document.getElementById('auth-form');
    const toggleLink = document.getElementById('toggle-link');
    const formTitle = document.getElementById('form-title');
    const formSubtitle = document.getElementById('form-subtitle');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = document.getElementById('btn-text');
    const emailGroup = document.getElementById('email-group');
    const studentIdGroup = document.getElementById('student-id-group');
    const toggleQuestion = document.getElementById('toggle-question');
    
    let isLogin = true;
    
    toggleLink.addEventListener('click', () => {
        isLogin = !isLogin;
        updateFormMode();
    });
    
    function updateFormMode() {
        if (isLogin) {
            formTitle.textContent = 'Welcome Back';
            formSubtitle.textContent = 'Sign in to your account';
            btnText.textContent = 'Sign In';
            emailGroup.style.display = 'none';
            studentIdGroup.style.display = 'none';
            toggleQuestion.textContent = "Don't have an account?";
            toggleLink.textContent = 'Create Account';
        } else {
            formTitle.textContent = 'Create Account';
            formSubtitle.textContent = 'Join our student portal today';
            btnText.textContent = 'Create Account';
            emailGroup.style.display = 'block';
            studentIdGroup.style.display = 'block';
            toggleQuestion.textContent = 'Already have an account?';
            toggleLink.textContent = 'Sign In';
        }
    }
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const email = document.getElementById('email').value.trim();
        const studentId = document.getElementById('student-id').value.trim();
        
        if (isLogin) {
            handleLogin(username, password);
        } else {
            handleRegistration(username, password, email, studentId);
        }
    });
}

function handleLogin(username, password) {
    if (!username || !password) {
        showAlert('Please fill in all required fields', 'error');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        showAlert('Login successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'courses.html';
        }, 1000);
    } else {
        showAlert('Invalid username or password', 'error');
    }
}

function handleRegistration(username, password, email, studentId) {
    if (!username || !password || !email || !studentId) {
        showAlert('Please fill in all required fields', 'error');
        return;
    }
    
    if (password.length < 6) {
        showAlert('Password must be at least 6 characters long', 'error');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    if (users.find(u => u.username === username)) {
        showAlert('Username already exists', 'error');
        return;
    }
    
    if (users.find(u => u.email === email)) {
        showAlert('Email already registered', 'error');
        return;
    }
    
    const newUser = { 
        username, 
        password, 
        email, 
        studentId,
        enrolledCourses: [],
        registrationDate: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    
    showAlert('Registration successful! Redirecting...', 'success');
    setTimeout(() => {
        window.location.href = 'courses.html';
    }, 1000);
}

function initCoursesPage() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }
    
    document.getElementById('student-name').textContent = currentUser.username;
    
    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    });
    
    renderCourses();
    updateEnrolledSection();
}

function renderCourses() {
    const coursesGrid = document.getElementById('courses-grid');
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    coursesGrid.innerHTML = '';
    
    let availableCount = 0;
    
    cseSubjects.forEach(course => {
        const isEnrolled = currentUser.enrolledCourses.includes(course.id);
        if (!isEnrolled) availableCount++;
        
        const courseCard = document.createElement('div');
        courseCard.className = 'course-card';
        courseCard.innerHTML = `
            <h3>${course.name}</h3>
            <div class="course-info">
                <span><strong>Code:</strong> ${course.code}</span>
                <span><strong>Credits:</strong> ${course.credits}</span>
            </div>
            <p class="course-description">${course.description}</p>
            <button class="enroll-btn" onclick="enrollCourse(${course.id})" ${isEnrolled ? 'disabled' : ''}>
                ${isEnrolled ? '<i class="fas fa-check"></i> Enrolled' : '<i class="fas fa-plus"></i> Enroll Now'}
            </button>
        `;
        
        coursesGrid.appendChild(courseCard);
    });
    
    document.getElementById('available-courses').textContent = availableCount;
}

function enrollCourse(courseId) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const users = JSON.parse(localStorage.getItem('users'));
    
    if (!currentUser.enrolledCourses.includes(courseId)) {
        currentUser.enrolledCourses.push(courseId);
        
        const userIndex = users.findIndex(u => u.username === currentUser.username);
        users[userIndex] = currentUser;
        
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        showAlert('Course enrolled successfully!', 'success');
        renderCourses();
        updateEnrolledSection();
    }
}

function updateEnrolledSection() {
    const enrolledList = document.getElementById('enrolled-list');
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    enrolledList.innerHTML = '';
    
    if (currentUser.enrolledCourses.length === 0) {
        enrolledList.innerHTML = `
            <li class="empty-state">
                <i class="fas fa-info-circle"></i>
                No courses enrolled yet
            </li>
        `;
        document.getElementById('enrolled-count').textContent = '0';
        document.getElementById('total-credits').textContent = '0';
        return;
    }
    
    let totalCredits = 0;
    
    currentUser.enrolledCourses.forEach(courseId => {
        const course = cseSubjects.find(c => c.id === courseId);
        if (course) {
            totalCredits += course.credits;
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="enrolled-course-content">
                    <div class="course-details">
                        <strong>${course.name}</strong><br>
                        <small>${course.code} • ${course.credits} credits</small>
                    </div>
                    <button class="remove-btn" onclick="removeCourse(${course.id})" title="Remove Course">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
            enrolledList.appendChild(li);
        }
    });
    
    document.getElementById('enrolled-count').textContent = currentUser.enrolledCourses.length;
    document.getElementById('total-credits').textContent = totalCredits;
}

function removeCourse(courseId) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const users = JSON.parse(localStorage.getItem('users'));
    
    const courseIndex = currentUser.enrolledCourses.indexOf(courseId);
    if (courseIndex > -1) {
        currentUser.enrolledCourses.splice(courseIndex, 1);
        
        const userIndex = users.findIndex(u => u.username === currentUser.username);
        users[userIndex] = currentUser;
        
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        showAlert('Course removed successfully!', 'success');
        renderCourses();
        updateEnrolledSection();
    }
}

function showAlert(message, type) {
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        animation: slideIn 0.3s ease;
        max-width: 300px;
    `;
    
    if (type === 'success') {
        alert.style.background = '#28a745';
    } else {
        alert.style.background = '#dc3545';
    }
    
    alert.textContent = message;
    document.body.appendChild(alert);
    
    // Add slide-in animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    // Remove alert after 3 seconds
    setTimeout(() => {
        alert.remove();
        style.remove();
    }, 3000);
}