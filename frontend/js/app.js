// ========================================
// EMPLOYEE MANAGEMENT SYSTEM - COMPLETE FIXED VERSION
// All functionality in one file
// ========================================

const API_URL = 'http://localhost:5000/api';

// ========================================
// NOTIFICATION SYSTEM
// ========================================
class NotificationSystem {
    constructor() {
        this.container = document.createElement('div');
        this.container.className = 'notification-container';
        document.body.appendChild(this.container);
    }

    show(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = 'notification ' + type;
        notification.textContent = message;
        
        notification.style.cssText = `
            background: white;
            border-radius: 12px;
            padding: 16px 20px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            transform: translateX(400px);
            opacity: 0;
            transition: all 0.3s ease;
            border-left: 4px solid;
            font-size: 14px;
            color: #333;
            font-weight: 500;
        `;
        
        if (type === 'success') {
            notification.style.borderLeftColor = '#10b981';
        } else if (type === 'error') {
            notification.style.borderLeftColor = '#ef4444';
        } else {
            notification.style.borderLeftColor = '#3b82f6';
        }
        
        this.container.appendChild(notification);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
            notification.style.opacity = '1';
        }, 10);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(400px)';
            notification.style.opacity = '0';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, duration);
    }
    
    success(message, duration) {
        this.show(message, 'success', duration);
    }
    
    error(message, duration) {
        this.show(message, 'error', duration);
    }
    
    info(message, duration) {
        this.show(message, 'info', duration);
    }
}

// Create global notification instance
const notifications = new NotificationSystem();

// Notification helpers
function showSuccess(message) {
    notifications.success(message);
}

function showError(message) {
    notifications.error(message);
}

function showInfo(message) {
    notifications.info(message);
}

// ========================================
// FORMAT DATE FUNCTION (YYYY/MM/DD)
// ========================================
function formatDate(dateString) {
    if (!dateString) return '-';
    if (/^\d{4}\/\d{2}\/\d{2}$/.test(dateString)) {
        return dateString;
    }
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return year + '/' + month + '/' + day;
    } catch (e) {
        return dateString;
    }
}

// ========================================
// LOGOUT FUNCTION
// ========================================
async function logout() {
    try {
        await fetch(API_URL + '/logout', {
            method: 'POST',
            credentials: 'include'
        });
        window.location.href = 'home.html';
    } catch (error) {
        window.location.href = 'home.html';
    }
}

// ========================================
// SESSION CHECK
// ========================================
async function checkSession() {
    try {
        const response = await fetch(API_URL + '/check-session', {
            credentials: 'include',
            cache: 'no-store'
        });
        return await response.json();
    } catch (error) {
        return { loggedIn: false };
    }
}

// ========================================
// PAGE ROUTING
// ========================================
const currentPage = window.location.pathname.split('/').pop() || 'home.html';

document.addEventListener('DOMContentLoaded', async function() {
    
    // ========== HOME PAGE ==========
    if (currentPage === 'home.html') {
        // No session check needed
    }
    
    // ========== ADMIN LOGIN ==========
    else if (currentPage === 'admin-login.html') {
        const form = document.getElementById('adminLoginForm');
        if (form) {
            form.addEventListener('submit', async function(e) {
                e.preventDefault();
                
                const employeeNumber = document.getElementById('employeeNumber').value;
                const password = document.getElementById('password').value;
                const loginBtn = document.getElementById('loginBtn');
                
                loginBtn.disabled = true;
                loginBtn.textContent = 'Logging in...';
                
                try {
                    const response = await fetch(API_URL + '/admin-login', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({ employeeNumber, password })
                    });
                    
                    const data = await response.json();
                    
                    if (response.ok) {
                        if (data.role !== 'admin') {
                            showError('Access denied. Not an admin account.');
                            loginBtn.disabled = false;
                            loginBtn.textContent = 'Login as Admin';
                            return;
                        }
                        
                        showSuccess('Login successful!');
                        setTimeout(() => {
                            window.location.href = 'admin-dashboard.html';
                        }, 500);
                    } else {
                        showError(data.error || 'Login failed');
                        loginBtn.disabled = false;
                        loginBtn.textContent = 'Login as Admin';
                    }
                } catch (error) {
                    showError('Connection error');
                    loginBtn.disabled = false;
                    loginBtn.textContent = 'Login as Admin';
                }
            });
        }
    }
    
    // ========== EMPLOYEE LOGIN ==========
    else if (currentPage === 'login.html') {
        const form = document.getElementById('loginForm');
        if (form) {
            form.addEventListener('submit', async function(e) {
                e.preventDefault();
                
                const employeeNumber = document.getElementById('employeeNumber').value;
                const password = document.getElementById('password').value;
                const loginBtn = document.getElementById('loginBtn');
                
                loginBtn.disabled = true;
                loginBtn.textContent = 'Logging in...';
                
                try {
                    const response = await fetch(API_URL + '/login', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({ employeeNumber, password })
                    });
                    
                    const data = await response.json();
                    
                    if (response.ok) {
                        if (data.role !== 'employee') {
                            showError('Access denied. Not an employee account.');
                            loginBtn.disabled = false;
                            loginBtn.textContent = 'Login';
                            return;
                        }
                        
                        showSuccess('Login successful!');
                        setTimeout(() => {
                            window.location.href = 'dashboard.html';
                        }, 500);
                    } else {
                        showError(data.error || 'Login failed');
                        loginBtn.disabled = false;
                        loginBtn.textContent = 'Login';
                    }
                } catch (error) {
                    showError('Connection error');
                    loginBtn.disabled = false;
                    loginBtn.textContent = 'Login';
                }
            });
        }
    }
    
    // ========== REGISTRATION PAGE ==========
    else if (currentPage === 'register.html') {
        const form = document.getElementById('registerForm');
        const password = document.getElementById('password');
        const confirmPassword = document.getElementById('confirmPassword');
        const lengthReq = document.getElementById('lengthReq');
        const matchReq = document.getElementById('matchReq');
        
        // Password validation
        if (password && confirmPassword) {
            function validatePassword() {
                const pass = password.value;
                const confirm = confirmPassword.value;
                
                if (pass.length >= 8) {
                    lengthReq.classList.add('met');
                } else {
                    lengthReq.classList.remove('met');
                }
                
                if (pass && confirm && pass === confirm) {
                    matchReq.classList.add('met');
                } else {
                    matchReq.classList.remove('met');
                }
            }
            
            password.addEventListener('input', validatePassword);
            confirmPassword.addEventListener('input', validatePassword);
        }
        
        if (form) {
            form.addEventListener('submit', async function(e) {
                e.preventDefault();
                
                const employeeNumber = document.getElementById('employeeNumber').value;
                const fullName = document.getElementById('fullName').value;
                const password = document.getElementById('password').value;
                const confirmPassword = document.getElementById('confirmPassword').value;
                const position = document.getElementById('position').value;
                const dateHired = document.getElementById('dateHired').value;
                const registerBtn = document.getElementById('registerBtn');
                
                if (password !== confirmPassword) {
                    showError('Passwords do not match');
                    return;
                }
                
                if (password.length < 8) {
                    showError('Password must be at least 8 characters');
                    return;
                }
                
                registerBtn.disabled = true;
                registerBtn.textContent = 'Creating Account...';
                
                try {
                    const response = await fetch(API_URL + '/register', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            employeeNumber,
                            fullName,
                            password,
                            position,
                            dateHired
                        })
                    });
                    
                    const data = await response.json();
                    
                    if (response.ok) {
                        showSuccess('Registration successful!');
                        setTimeout(() => {
                            window.location.href = 'login.html';
                        }, 2000);
                    } else {
                        showError(data.error || 'Registration failed');
                        registerBtn.disabled = false;
                        registerBtn.textContent = 'Create Account';
                    }
                } catch (error) {
                    showError('Connection error');
                    registerBtn.disabled = false;
                    registerBtn.textContent = 'Create Account';
                }
            });
        }
    }
    
    // ========== EMPLOYEE DASHBOARD ==========
    else if (currentPage === 'dashboard.html') {
        const session = await checkSession();
        
        if (!session.loggedIn) {
            window.location.href = 'home.html';
            return;
        }
        
        if (session.role !== 'employee') {
            showError('Access denied. Employee account required.');
            setTimeout(() => {
                window.location.href = 'home.html';
            }, 2000);
            return;
        }
        
        await loadProfile();
        
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) logoutBtn.addEventListener('click', logout);
        
        const editBtn = document.getElementById('editBtn');
        if (editBtn) {
            editBtn.addEventListener('click', function() {
                const editForm = document.getElementById('editForm');
                if (editForm) {
                    editForm.classList.remove('hidden');
                    populateEditForm();
                }
            });
        }
        
        const cancelBtn = document.getElementById('cancelBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', function() {
                const editForm = document.getElementById('editForm');
                if (editForm) {
                    editForm.classList.add('hidden');
                }
            });
        }
        
        const saveBtn = document.getElementById('saveBtn');
        if (saveBtn) saveBtn.addEventListener('click', saveProfile);
        
        const uploadBtn = document.getElementById('uploadBtn');
        if (uploadBtn) {
            uploadBtn.addEventListener('click', function() {
                window.location.href = 'upload.html';
            });
        }
    }
    
    // ========== UPLOAD PAGE ==========
    else if (currentPage === 'upload.html') {
        const session = await checkSession();
        
        if (!session.loggedIn) {
            window.location.href = 'home.html';
            return;
        }
        
        if (session.role !== 'employee') {
            showError('Access denied. Employee account required.');
            setTimeout(() => {
                window.location.href = 'home.html';
            }, 2000);
            return;
        }
        
        setTimeout(() => {
            initializeUploadPage();
        }, 100);
        
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) logoutBtn.addEventListener('click', logout);
    }
    
    // ========== ADMIN DASHBOARD ==========
    else if (currentPage === 'admin-dashboard.html') {
        const session = await checkSession();
        
        if (!session.loggedIn) {
            window.location.href = 'home.html';
            return;
        }
        
        if (session.role !== 'admin') {
            showError('Access denied. Admin account required.');
            setTimeout(() => {
                window.location.href = 'home.html';
            }, 2000);
            return;
        }
        
        await loadAdminStatistics();
        await loadEmployees();
        
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) logoutBtn.addEventListener('click', logout);
        
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            let searchTimeout;
            searchInput.addEventListener('input', function() {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    loadEmployees(searchInput.value);
                }, 300);
            });
        }
        
        const statusFilter = document.getElementById('statusFilter');
        if (statusFilter) {
            statusFilter.addEventListener('change', function() {
                // Filter will be applied on the client side for now
                filterTableByStatus(statusFilter.value);
            });
        }
        
        const modalClose = document.getElementById('modalClose');
        if (modalClose) modalClose.addEventListener('click', closeModal);
        
        const modal = document.getElementById('employeeModal');
        if (modal) {
            modal.addEventListener('click', function(e) {
                if (e.target === modal) closeModal();
            });
        }
    }
});

// ========================================
// ADMIN FUNCTIONS
// ========================================

// Load admin dashboard statistics - UPDATED to show Rejected
async function loadAdminStatistics() {
    try {
        const response = await fetch(API_URL + '/admin/statistics', {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch statistics');
        }
        
        const stats = await response.json();
        
        // Update statistics display - Rejected instead of Documents
        const totalEl = document.getElementById('totalEmployees');
        const pendingEl = document.getElementById('pendingEmployees');
        const approvedEl = document.getElementById('approvedEmployees');
        const rejectedEl = document.getElementById('rejectedEmployees'); // Changed from documentsTotal
        
        if (totalEl) totalEl.textContent = stats.totalEmployees || 0;
        if (pendingEl) pendingEl.textContent = stats.pendingEmployees || 0;
        if (approvedEl) approvedEl.textContent = stats.approvedEmployees || 0;
        if (rejectedEl) rejectedEl.textContent = stats.rejectedEmployees || 0; // Changed
        
    } catch (error) {
        console.error('Failed to load statistics:', error);
        showError('Failed to load dashboard statistics');
    }
}

async function loadEmployees(search) {
    search = search || '';
    
    const tbody = document.getElementById('employeesBody');
    const loading = document.getElementById('loading');
    const tableWrapper = document.getElementById('tableWrapper');
    
    if (!tbody) return;
    
    if (loading) loading.style.display = 'block';
    if (tableWrapper) tableWrapper.style.display = 'none';
    
    try {
        let url = API_URL + '/admin/employees';
        if (search) url += '?search=' + encodeURIComponent(search);
        
        const response = await fetch(url, { credentials: 'include' });
        const employees = await response.json();
        
        if (loading) loading.style.display = 'none';
        if (tableWrapper) tableWrapper.style.display = 'block';
        
        if (!employees || employees.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px;">No employees found</td></tr>';
            return;
        }
        
        // Store employees data for filtering
        window.employeesData = employees;
        
        let html = '';
        for (let i = 0; i < employees.length; i++) {
            const emp = employees[i];
            let statusClass = 'status-badge';
            if (emp.employmentStatus === 'Approved') statusClass += ' approved';
            else if (emp.employmentStatus === 'Rejected') statusClass += ' rejected';
            else statusClass += ' pending';
            
            html += '<tr onclick="openEmployeeModal(' + emp.id + ')">';
            html += '<td>' + (emp.employeeNumber || '') + '</td>';
            html += '<td>' + (emp.fullName || '') + '</td>';
            html += '<td>' + (emp.position || '') + '</td>';
            html += '<td>' + (emp.dateSubmitted || '') + '</td>';
            html += '<td><span class="doc-count">' + (emp.documentsComplied || '0/5') + '</span></td>';
            html += '<td><span class="' + statusClass + '">' + (emp.employmentStatus || 'Pending') + '</span></td>';
            html += '<td>';
            html += '<button class="action-btn" onclick="event.stopPropagation(); openEmployeeModal(' + emp.id + ')">';
            html += 'View Details';
            html += '</button>';
            html += '</td>';
            html += '</tr>';
        }
        
        tbody.innerHTML = html;
        
    } catch (error) {
        console.error('Failed to load employees:', error);
        if (loading) {
            loading.innerHTML = 'Failed to load. <button onclick="loadEmployees()" class="action-btn">Retry</button>';
        }
    }
}

// Filter table by status
function filterTableByStatus(status) {
    const tbody = document.getElementById('employeesBody');
    if (!tbody || !window.employeesData) return;
    
    if (status === 'all') {
        // Reload all employees
        loadEmployees(document.getElementById('searchInput').value);
        return;
    }
    
    const filtered = window.employeesData.filter(emp => emp.employmentStatus === status);
    
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px;">No employees with status: ' + status + '</td></tr>';
        return;
    }
    
    let html = '';
    for (let i = 0; i < filtered.length; i++) {
        const emp = filtered[i];
        let statusClass = 'status-badge';
        if (emp.employmentStatus === 'Approved') statusClass += ' approved';
        else if (emp.employmentStatus === 'Rejected') statusClass += ' rejected';
        else statusClass += ' pending';
        
        html += '<tr onclick="openEmployeeModal(' + emp.id + ')">';
        html += '<td>' + (emp.employeeNumber || '') + '</td>';
        html += '<td>' + (emp.fullName || '') + '</td>';
        html += '<td>' + (emp.position || '') + '</td>';
        html += '<td>' + (emp.dateSubmitted || '') + '</td>';
        html += '<td><span class="doc-count">' + (emp.documentsComplied || '0/5') + '</span></td>';
        html += '<td><span class="' + statusClass + '">' + (emp.employmentStatus || 'Pending') + '</span></td>';
        html += '<td>';
        html += '<button class="action-btn" onclick="event.stopPropagation(); openEmployeeModal(' + emp.id + ')">';
        html += 'View Details';
        html += '</button>';
        html += '</td>';
        html += '</tr>';
    }
    
    tbody.innerHTML = html;
}

window.openEmployeeModal = async function(employeeId) {
    const modal = document.getElementById('employeeModal');
    const modalBody = document.getElementById('modalBody');
    
    if (!modal || !modalBody) return;
    
    modalBody.innerHTML = '<div style="text-align: center; padding: 40px;">Loading...</div>';
    modal.classList.add('show');
    
    try {
        const response = await fetch(API_URL + '/admin/employee-details/' + employeeId, {
            credentials: 'include'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            renderEmployeeModal(data);
        } else {
            modalBody.innerHTML = '<div style="text-align: center; padding: 40px; color: #ef4444;">Failed to load employee details</div>';
        }
    } catch (error) {
        console.error('Modal load error:', error);
        modalBody.innerHTML = '<div style="text-align: center; padding: 40px; color: #ef4444;">Failed to load</div>';
    }
};

function renderEmployeeModal(data) {
    const modalBody = document.getElementById('modalBody');
    if (!modalBody) return;
    
    const employee = data.employee;
    const documents = data.documents || {};
    
    let docsHtml = '';
    const docTypes = ['sss', 'pagibig', 'philhealth', 'tin', 'medical'];
    const docLabels = { sss: 'SSS', pagibig: 'PAGIBIG', philhealth: 'PHILHEALTH', tin: 'TIN', medical: 'Medical' };
    
    for (let i = 0; i < docTypes.length; i++) {
        const type = docTypes[i];
        const status = documents[type] ? 'Uploaded' : 'Not Uploaded';
        const statusClass = documents[type] ? 'uploaded' : 'pending';
        
        docsHtml += '<div class="document-item">';
        docsHtml += '    <div class="document-info">';
        docsHtml += '        <span class="document-name">' + docLabels[type] + '</span>';
        docsHtml += '        <span class="document-badge ' + statusClass + '">' + status + '</span>';
        docsHtml += '    </div>';
        if (documents[type]) {
            docsHtml += '    <button class="view-btn" onclick="viewEmployeeDocument(' + employee.id + ', \'' + type + '\')">View</button>';
        }
        docsHtml += '</div>';
    }
    
    modalBody.innerHTML = `
        <div class="detail-section">
            <h3>Personal Information</h3>
            <div class="detail-grid">
                <div class="detail-item"><label>Employee #</label><p>${employee.employeeNumber || '-'}</p></div>
                <div class="detail-item"><label>Full Name</label><p>${employee.fullName || '-'}</p></div>
                <div class="detail-item"><label>Position</label><p>${employee.position || '-'}</p></div>
                <div class="detail-item"><label>Date Hired</label><p>${employee.dateHired || '-'}</p></div>
                <div class="detail-item"><label>Submitted</label><p>${employee.dateSubmitted || '-'}</p></div>
            </div>
        </div>
        <div class="detail-section">
            <h3>Documents</h3>
            <div class="document-list">${docsHtml}</div>
        </div>
        <div class="detail-section">
            <h3>Status</h3>
            <div class="status-control">
                <button class="status-btn approve ${employee.employmentStatus === 'Approved' ? 'active' : ''}" 
                        onclick="updateEmployeeStatus(${employee.id}, 'Approved')">Approve</button>
                <button class="status-btn pending-btn ${employee.employmentStatus === 'Pending' ? 'active' : ''}" 
                        onclick="updateEmployeeStatus(${employee.id}, 'Pending')">Pending</button>
                <button class="status-btn reject ${employee.employmentStatus === 'Rejected' ? 'active' : ''}" 
                        onclick="updateEmployeeStatus(${employee.id}, 'Rejected')">Reject</button>
            </div>
        </div>
    `;
}

window.viewEmployeeDocument = async function(userId, type) {
    try {
        const response = await fetch(API_URL + '/admin/view-document/' + userId + '/' + type, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            window.open(url, '_blank');
        } else {
            showError('Failed to view document');
        }
    } catch (error) {
        console.error('View document error:', error);
        showError('Failed to view document');
    }
};

window.updateEmployeeStatus = async function(employeeId, status) {
    try {
        const response = await fetch(API_URL + '/admin/update-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ employeeId, status })
        });
        
        if (response.ok) {
            showSuccess('Status updated');
            
            // Refresh statistics and employee list
            await loadAdminStatistics();
            
            const searchInput = document.getElementById('searchInput');
            await loadEmployees(searchInput ? searchInput.value : '');
            
            const modal = document.getElementById('employeeModal');
            if (modal && modal.classList.contains('show')) {
                await openEmployeeModal(employeeId);
            }
        } else {
            const data = await response.json();
            showError(data.error || 'Update failed');
        }
    } catch (error) {
        console.error('Status update error:', error);
        showError('Update failed');
    }
};

function closeModal() {
    const modal = document.getElementById('employeeModal');
    if (modal) modal.classList.remove('show');
}

window.closeModal = closeModal;

// ========================================
// EMPLOYEE FUNCTIONS
// ========================================

async function loadProfile() {
    try {
        const response = await fetch(API_URL + '/employee/profile', {
            credentials: 'include'
        });
        const profile = await response.json();
        
        if (response.ok) {
            const empNumberEl = document.getElementById('empNumber');
            const fullNameEl = document.getElementById('fullName');
            const positionEl = document.getElementById('position');
            const dateHiredEl = document.getElementById('dateHired');
            const statusEl = document.getElementById('status');
            const uploadedCountEl = document.getElementById('uploadedCount');
            const progressFill = document.getElementById('progressFill');
            const progressPercentage = document.getElementById('progressPercentage');
            
            if (empNumberEl) empNumberEl.textContent = profile.employeeNumber || '-';
            if (fullNameEl) fullNameEl.textContent = profile.fullName || '-';
            if (positionEl) positionEl.textContent = profile.position || '-';
            if (dateHiredEl) dateHiredEl.textContent = formatDate(profile.dateHired);
            
            if (statusEl) {
                statusEl.textContent = profile.employmentStatus || 'Pending';
                statusEl.className = 'stat-value status-badge ' + (profile.employmentStatus || 'pending').toLowerCase();
            }
            
            const uploadedCount = profile.documentsUploaded || 0;
            if (uploadedCountEl) uploadedCountEl.textContent = uploadedCount + '/5';
            
            if (progressFill) {
                const percentage = (uploadedCount / 5) * 100;
                progressFill.style.width = percentage + '%';
            }
            
            if (progressPercentage) {
                const percentage = (uploadedCount / 5) * 100;
                progressPercentage.textContent = Math.round(percentage) + '%';
            }
            
            if (profile.documents) {
                updateDocumentBadges(profile.documents);
            }
        } else {
            showError('Failed to load profile');
        }
    } catch (error) {
        console.error('Profile load error:', error);
        showError('Failed to load profile');
    }
}

function populateEditForm() {
    const fullNameEl = document.getElementById('fullName');
    const positionEl = document.getElementById('position');
    const dateHiredEl = document.getElementById('dateHired');
    const editFullName = document.getElementById('editFullName');
    const editPosition = document.getElementById('editPosition');
    const editDateHired = document.getElementById('editDateHired');
    
    if (editFullName && fullNameEl) editFullName.value = fullNameEl.textContent;
    if (editPosition && positionEl) editPosition.value = positionEl.textContent;
    
    if (editDateHired && dateHiredEl) {
        const dateHired = dateHiredEl.textContent;
        if (dateHired && dateHired !== '-') {
            const parts = dateHired.split('/');
            if (parts.length === 3) {
                editDateHired.value = parts[0] + '-' + parts[1] + '-' + parts[2];
            }
        }
    }
}

async function saveProfile() {
    const fullName = document.getElementById('editFullName').value;
    const position = document.getElementById('editPosition').value;
    const dateHired = document.getElementById('editDateHired').value;
    
    if (!fullName || !position || !dateHired) {
        showError('All fields are required');
        return;
    }
    
    const saveBtn = document.getElementById('saveBtn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';
    
    try {
        const response = await fetch(API_URL + '/employee/update-profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ fullName, position, dateHired })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showSuccess('Profile updated successfully');
            
            const fullNameEl = document.getElementById('fullName');
            const positionEl = document.getElementById('position');
            const dateHiredEl = document.getElementById('dateHired');
            const editForm = document.getElementById('editForm');
            
            if (fullNameEl) fullNameEl.textContent = data.profile.fullName;
            if (positionEl) positionEl.textContent = data.profile.position;
            if (dateHiredEl) dateHiredEl.textContent = formatDate(data.profile.dateHired);
            if (editForm) editForm.classList.add('hidden');
        } else {
            showError(data.error || 'Update failed');
        }
    } catch (error) {
        console.error('Save profile error:', error);
        showError('Update failed');
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Changes';
    }
}

function updateDocumentBadges(documents) {
    const docTypes = ['sss', 'pagibig', 'philhealth', 'tin', 'medical'];
    
    for (let i = 0; i < docTypes.length; i++) {
        const type = docTypes[i];
        const badge = document.getElementById(type + 'Badge');
        if (badge) {
            if (documents[type]) {
                badge.textContent = 'Uploaded';
                badge.className = 'document-badge uploaded';
            } else {
                badge.textContent = 'Not Uploaded';
                badge.className = 'document-badge pending';
            }
        }
    }
}

// ========================================
// UPLOAD PAGE FUNCTIONS
// ========================================

function initializeUploadPage() {
    if (!document.getElementById('uploadGrid')) return;
    
    populateUploadGrid();
    loadDocumentStatus();
    setupUploadForm();
}

function populateUploadGrid() {
    const uploadGrid = document.getElementById('uploadGrid');
    if (!uploadGrid) return;
    
    const documentTypes = [
        { id: 'sss', name: 'SSS', desc: 'Social Security System' },
        { id: 'pagibig', name: 'PAGIBIG', desc: 'Home Development Mutual Fund' },
        { id: 'philhealth', name: 'PHILHEALTH', desc: 'Philippine Health Insurance' },
        { id: 'tin', name: 'TIN', desc: 'Tax Identification Number' },
        { id: 'medical', name: 'Medical', desc: 'Medical Certificate' }
    ];
    
    let html = '';
    for (let i = 0; i < documentTypes.length; i++) {
        const type = documentTypes[i];
        html += `
            <div class="upload-card">
                <div class="upload-card-header">
                    <div class="upload-card-title">${type.name}</div>
                    <div class="upload-card-subtitle">${type.desc}</div>
                </div>
                <div class="file-input-wrapper">
                    <input type="file" id="${type.id}" name="${type.id}" accept=".pdf,.jpg,.jpeg,.png">
                </div>
            </div>
        `;
    }
    uploadGrid.innerHTML = html;
}

async function loadDocumentStatus() {
    try {
        const response = await fetch(API_URL + '/employee/documents', {
            credentials: 'include'
        });
        const docs = await response.json();
        
        if (response.ok) {
            updateDocumentUI(docs);
        }
    } catch (error) {
        console.error('Load document status error:', error);
        showError('Failed to load documents');
    }
}

function updateDocumentUI(docs) {
    const statusList = document.getElementById('documentStatusList');
    if (!statusList) return;
    
    const documentTypes = [
        { id: 'sss', name: 'SSS', desc: 'Social Security System' },
        { id: 'pagibig', name: 'PAGIBIG', desc: 'Home Development Mutual Fund' },
        { id: 'philhealth', name: 'PHILHEALTH', desc: 'Philippine Health Insurance' },
        { id: 'tin', name: 'TIN', desc: 'Tax Identification Number' },
        { id: 'medical', name: 'Medical', desc: 'Medical Certificate' }
    ];
    
    let html = '';
    let uploadedCount = 0;
    
    for (let i = 0; i < documentTypes.length; i++) {
        const type = documentTypes[i];
        const isUploaded = docs && docs[type.id];
        
        if (isUploaded) uploadedCount++;
        
        html += `
            <div class="status-item ${isUploaded ? 'uploaded' : ''}">
                <div class="status-info">
                    <div class="status-name">${type.name}</div>
                    <div class="status-desc">${type.desc}</div>
                </div>
                <div class="status-badge-wrapper">
                    <span class="document-badge ${isUploaded ? 'uploaded' : 'pending'}">
                        ${isUploaded ? 'Uploaded' : 'Not Uploaded'}
                    </span>
                    ${isUploaded ? `
                        <button class="view-btn" onclick="viewDocument('${type.id}')">View</button>
                    ` : ''}
                </div>
            </div>
        `;
    }
    
    statusList.innerHTML = html;
    
    // Update stats
    const uploadedCountEl = document.getElementById('uploadedCount');
    const completionCountEl = document.getElementById('completionCount');
    const progressCountEl = document.getElementById('progressCount');
    const uploadProgressEl = document.getElementById('uploadProgress');
    
    if (uploadedCountEl) uploadedCountEl.textContent = uploadedCount + '/5';
    if (completionCountEl) completionCountEl.textContent = uploadedCount + '/5';
    if (progressCountEl) progressCountEl.textContent = uploadedCount + '/5';
    
    if (uploadProgressEl) {
        const percentage = (uploadedCount / 5) * 100;
        uploadProgressEl.style.width = percentage + '%';
    }
}

function setupUploadForm() {
    const form = document.getElementById('uploadForm');
    if (!form) return;
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData();
        let hasFiles = false;
        
        const fileInputs = ['sss', 'pagibig', 'philhealth', 'tin', 'medical'];
        for (let i = 0; i < fileInputs.length; i++) {
            const input = document.getElementById(fileInputs[i]);
            if (input && input.files && input.files[0]) {
                formData.append(fileInputs[i], input.files[0]);
                hasFiles = true;
            }
        }
        
        if (!hasFiles) {
            showError('Please select at least one file');
            return;
        }
        
        const uploadBtn = document.getElementById('uploadBtn');
        if (uploadBtn) {
            uploadBtn.disabled = true;
            uploadBtn.textContent = 'Uploading...';
        }
        
        try {
            const response = await fetch(API_URL + '/employee/upload', {
                method: 'POST',
                credentials: 'include',
                body: formData
            });
            
            const data = await response.json();
            
            if (response.ok) {
                showSuccess('Documents uploaded successfully!');
                
                await loadDocumentStatus();
                
                for (let i = 0; i < fileInputs.length; i++) {
                    const input = document.getElementById(fileInputs[i]);
                    if (input) input.value = '';
                }
            } else {
                showError(data.error || 'Upload failed');
            }
        } catch (error) {
            console.error('Upload error:', error);
            showError('Upload failed');
        } finally {
            if (uploadBtn) {
                uploadBtn.disabled = false;
                uploadBtn.textContent = 'Upload Selected Files';
            }
        }
    });
}

// Modern Document Viewer with Modal
window.viewDocument = async function(type) {
    const modal = document.getElementById('documentViewerModal');
    const titleEl = document.getElementById('viewerDocumentTitle');
    const subtitleEl = document.getElementById('viewerDocumentSubtitle');
    const bodyEl = document.getElementById('viewerDocumentBody');
    const downloadBtn = document.getElementById('downloadDocumentBtn');
    
    if (!modal) return;
    
    const documentNames = {
        sss: { name: 'SSS Document', desc: 'Social Security System' },
        pagibig: { name: 'PAGIBIG Document', desc: 'Home Development Mutual Fund' },
        philhealth: { name: 'PHILHEALTH Document', desc: 'Philippine Health Insurance' },
        tin: { name: 'TIN Document', desc: 'Tax Identification Number' },
        medical: { name: 'Medical Certificate', desc: 'Medical Certificate' }
    };
    
    const docInfo = documentNames[type] || { name: 'Document', desc: '' };
    titleEl.textContent = docInfo.name;
    subtitleEl.textContent = docInfo.desc;
    
    bodyEl.innerHTML = `
        <div class="document-loading">
            <div class="spinner"></div>
            <p>Loading document...</p>
        </div>
    `;
    
    downloadBtn.href = '#';
    downloadBtn.removeAttribute('download');
    
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
    
    try {
        const response = await fetch(API_URL + '/employee/view-document/' + type, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const fileType = blob.type;
            const fileName = docInfo.name + '.' + (fileType.includes('pdf') ? 'pdf' : 
                                                   fileType.includes('jpeg') ? 'jpg' : 
                                                   fileType.includes('png') ? 'png' : 'bin');
            
            downloadBtn.href = url;
            downloadBtn.download = fileName;
            
            if (fileType.includes('pdf')) {
                bodyEl.innerHTML = `<iframe src="${url}" frameborder="0" title="${docInfo.name}"></iframe>`;
            } else if (fileType.includes('image')) {
                bodyEl.innerHTML = `<img src="${url}" alt="${docInfo.name}" title="${docInfo.name}">`;
            } else {
                bodyEl.innerHTML = `
                    <div class="document-placeholder">
                        <div class="placeholder-icon">📄</div>
                        <p>Document ready for download</p>
                        <p style="font-size: 0.85rem; color: #9CA3AF; margin-top: 0.5rem;">Click the download button below to view this document</p>
                    </div>
                `;
            }
        } else if (response.status === 404) {
            bodyEl.innerHTML = `
                <div class="document-error">
                    <div class="error-icon">🔍</div>
                    <p>Document not found</p>
                    <p class="error-hint">The document may have been moved or deleted</p>
                </div>
            `;
        } else {
            bodyEl.innerHTML = `
                <div class="document-error">
                    <div class="error-icon">⚠️</div>
                    <p>Failed to load document</p>
                    <p class="error-hint">Please try again later or contact support</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Document view error:', error);
        bodyEl.innerHTML = `
            <div class="document-error">
                <div class="error-icon">❌</div>
                <p>Error loading document</p>
                <p class="error-hint">${error.message || 'Network error'}</p>
            </div>
        `;
    }
};

function closeDocumentViewer() {
    const modal = document.getElementById('documentViewerModal');
    const bodyEl = document.getElementById('viewerDocumentBody');
    const downloadBtn = document.getElementById('downloadDocumentBtn');
    
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = '';
        
        setTimeout(() => {
            bodyEl.innerHTML = `
                <div class="document-loading">
                    <div class="spinner"></div>
                    <p>Loading document...</p>
                </div>
            `;
            downloadBtn.href = '#';
            downloadBtn.removeAttribute('download');
        }, 400);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('upload.html')) {
        const closeBtn = document.getElementById('closeViewerModal');
        const closeFooterBtn = document.getElementById('closeViewerBtn');
        const modal = document.getElementById('documentViewerModal');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', closeDocumentViewer);
        }
        
        if (closeFooterBtn) {
            closeFooterBtn.addEventListener('click', closeDocumentViewer);
        }
        
        if (modal) {
            modal.addEventListener('click', function(e) {
                if (e.target === modal) {
                    closeDocumentViewer();
                }
            });
        }
        
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && modal && modal.classList.contains('show')) {
                closeDocumentViewer();
            }
        });
        
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.attributeName === 'class') {
                    if (modal.classList.contains('show')) {
                        document.body.style.overflow = 'hidden';
                    } else {
                        document.body.style.overflow = '';
                    }
                }
            });
        });
        
        observer.observe(modal, { attributes: true });
    }
});

// Make functions globally available
window.logout = logout;