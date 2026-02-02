/**
 * Farm to Fit - Authentication System
 * Handles user login, registration, and role-based authentication
 */

// Storage key for user data
const STORAGE_KEY = 'farmtofit_auth';
const USERS_KEY = 'farmtofit_users';

// Default users for demo purposes
const defaultUsers = [
    {
        id: 1,
        email: 'user@farmtofit.com',
        password: 'user123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user',
        plan: 'Premium',
        createdAt: '2026-01-15'
    },
    {
        id: 2,
        email: 'nutritionist@farmtofit.com',
        password: 'nutri123',
        firstName: 'Sarah',
        lastName: 'Johnson',
        role: 'nutritionist',
        qualification: 'Registered Dietitian (RD)',
        specialization: 'Weight Loss',
        experience: 8,
        createdAt: '2025-06-01'
    },
    {
        id: 3,
        email: 'admin@farmtofit.com',
        password: 'admin123',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
        createdAt: '2025-01-01'
    }
];

// Initialize default users if not exists
function initializeUsers() {
    if (!localStorage.getItem(USERS_KEY)) {
        localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
    }
}

// Get all users
function getUsers() {
    initializeUsers();
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

// Save users
function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Get current user
function getCurrentUser() {
    const authData = localStorage.getItem(STORAGE_KEY);
    return authData ? JSON.parse(authData) : null;
}

// Set current user (login)
function setCurrentUser(user) {
    // Don't store password in session
    const { password, ...userWithoutPassword } = user;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userWithoutPassword));
}

// Clear current user (logout)
function logout() {
    localStorage.removeItem(STORAGE_KEY);
    window.location.href = 'login.html';
}

// Login function
function login(email, password, role) {
    const users = getUsers();
    const user = users.find(u => 
        u.email.toLowerCase() === email.toLowerCase() && 
        u.password === password && 
        u.role === role
    );
    
    if (user) {
        setCurrentUser(user);
        return { success: true, user };
    }
    
    return { success: false, message: 'Invalid credentials or role mismatch' };
}

// Register function
function register(userData) {
    const users = getUsers();
    
    // Check if email already exists
    if (users.some(u => u.email.toLowerCase() === userData.email.toLowerCase())) {
        return { success: false, message: 'Email already registered' };
    }
    
    // Create new user
    const newUser = {
        id: users.length + 1,
        ...userData,
        createdAt: new Date().toISOString().split('T')[0]
    };
    
    users.push(newUser);
    saveUsers(users);
    
    // Auto login after registration
    setCurrentUser(newUser);
    
    return { success: true, user: newUser };
}

// Check if user is authenticated
function isAuthenticated() {
    return getCurrentUser() !== null;
}

// Check user role
function hasRole(role) {
    const user = getCurrentUser();
    return user && user.role === role;
}

// Protect page based on role
function protectPage(allowedRoles) {
    const user = getCurrentUser();
    
    if (!user) {
        window.location.href = 'login.html';
        return false;
    }
    
    if (!allowedRoles.includes(user.role)) {
        // Redirect to appropriate dashboard
        redirectToDashboard(user.role);
        return false;
    }
    
    return true;
}

// Redirect to appropriate dashboard based on role
function redirectToDashboard(role) {
    switch (role) {
        case 'user':
            window.location.href = 'user-dashboard.html';
            break;
        case 'nutritionist':
            window.location.href = 'nutritionist-dashboard.html';
            break;
        case 'admin':
            window.location.href = 'admin-dashboard.html';
            break;
        default:
            window.location.href = 'login.html';
    }
}

// Initialize auth system when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    initializeUsers();
    
    // Role selector functionality
    const roleOptions = document.querySelectorAll('.role-option');
    let selectedRole = 'user';
    
    roleOptions.forEach(option => {
        option.addEventListener('click', function() {
            roleOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            selectedRole = this.dataset.role;
            
            // Show/hide nutritionist fields on register page
            const nutritionistFields = document.getElementById('nutritionistFields');
            if (nutritionistFields) {
                nutritionistFields.style.display = selectedRole === 'nutritionist' ? 'block' : 'none';
            }
        });
    });
    
    // Login form handler
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            const result = login(email, password, selectedRole);
            
            if (result.success) {
                showNotification('Login successful! Redirecting...', 'success');
                setTimeout(() => {
                    redirectToDashboard(result.user.role);
                }, 1000);
            } else {
                showNotification(result.message, 'error');
            }
        });
    }
    
    // Register form handler
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            if (password !== confirmPassword) {
                showNotification('Passwords do not match', 'error');
                return;
            }
            
            const userData = {
                firstName: document.getElementById('firstName').value,
                lastName: document.getElementById('lastName').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                password: password,
                role: selectedRole
            };
            
            // Add nutritionist-specific fields
            if (selectedRole === 'nutritionist') {
                userData.qualification = document.getElementById('qualification').value;
                userData.specialization = document.getElementById('specialization').value;
                userData.experience = document.getElementById('experience').value;
                userData.verified = false; // Needs admin verification
            }
            
            const result = register(userData);
            
            if (result.success) {
                showNotification('Registration successful! Redirecting...', 'success');
                setTimeout(() => {
                    redirectToDashboard(result.user.role);
                }, 1000);
            } else {
                showNotification(result.message, 'error');
            }
        });
    }
    
    // Logout button handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
    
    // Update user name displays in dashboards
    const user = getCurrentUser();
    if (user) {
        // Update various name displays
        const nameElements = [
            'userName', 'headerUserName', 'welcomeName',
            'nutritionistName', 'adminName'
        ];
        
        nameElements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                if (id === 'welcomeName' || id === 'headerUserName') {
                    element.textContent = user.firstName;
                } else {
                    element.textContent = `${user.firstName} ${user.lastName}`;
                }
            }
        });
    }
});

// Show notification
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        gap: 10px;
        font-family: 'Poppins', sans-serif;
        font-size: 14px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 5px 20px rgba(0,0,0,0.15);
        ${type === 'success' ? 'background: #d4edda; color: #155724; border: 1px solid #c3e6cb;' : ''}
        ${type === 'error' ? 'background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb;' : ''}
        ${type === 'info' ? 'background: #d1ecf1; color: #0c5460; border: 1px solid #bee5eb;' : ''}
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 4 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// Demo credentials display
function showDemoCredentials() {
    console.log('%c Farm to Fit - Demo Credentials ', 'background: #2ecc71; color: white; padding: 10px; font-size: 14px;');
    console.log('%c User: user@farmtofit.com / user123 ', 'background: #3498db; color: white; padding: 5px;');
    console.log('%c Nutritionist: nutritionist@farmtofit.com / nutri123 ', 'background: #9b59b6; color: white; padding: 5px;');
    console.log('%c Admin: admin@farmtofit.com / admin123 ', 'background: #e74c3c; color: white; padding: 5px;');
}

// Show demo credentials on page load
showDemoCredentials();
