// Admin Panel JavaScript
// Handles authentication, content management, and API interactions

const API_URL = window.location.origin;
let authToken = localStorage.getItem('authToken') || '';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupEventListeners();
    if (authToken) {
        loadAllContent();
    }
});

// Authentication
function checkAuth() {
    if (authToken) {
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('dashboard').style.display = 'flex';
    } else {
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('dashboard').style.display = 'none';
    }
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');

    try {
        const response = await fetch(`${API_URL}/api/admin/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (data.success) {
            authToken = data.token;
            localStorage.setItem('authToken', authToken);
            errorDiv.style.display = 'none';
            checkAuth();
            loadAllContent();
        } else {
            errorDiv.textContent = data.error || 'Login failed';
            errorDiv.style.display = 'block';
        }
    } catch (error) {
        errorDiv.textContent = 'Connection error. Make sure server is running.';
        errorDiv.style.display = 'block';
    }
});

document.getElementById('logoutBtn').addEventListener('click', () => {
    authToken = '';
    localStorage.removeItem('authToken');
    checkAuth();
});

// Navigation
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            showSection(section);
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // Forms
    document.getElementById('heroForm').addEventListener('submit', saveHero);
    document.getElementById('aboutForm').addEventListener('submit', saveAbout);
    document.getElementById('contactForm').addEventListener('submit', saveContact);
    document.getElementById('settingsForm').addEventListener('submit', changePassword);
    document.getElementById('skillModalForm').addEventListener('submit', saveSkill);
    document.getElementById('projectModalForm').addEventListener('submit', saveProject);

    // Message filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            loadMessages(btn.dataset.filter);
        });
    });
}

function showSection(section) {
    document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
    document.getElementById(`${section}Section`).style.display = 'block';
    
    if (section === 'messages') {
        loadMessages('all');
    }
}

// API Helper
async function apiCall(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
        ...options.headers
    };

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
    });

    if (response.status === 401) {
        authToken = '';
        localStorage.removeItem('authToken');
        checkAuth();
        throw new Error('Unauthorized');
    }

    return response.json();
}

// Hero Section
async function loadHero() {
    try {
        const data = await apiCall('/api/cms/hero');
        if (data.success && data.data) {
            document.getElementById('heroName').value = data.data.name || '';
            document.getElementById('heroTitle').value = data.data.title || '';
            document.getElementById('heroSubtitle').value = data.data.subtitle || '';
            document.getElementById('heroDescription').value = data.data.description || '';
            
            if (data.data.profile_image_url) {
                document.getElementById('heroImagePreview').innerHTML = 
                    `<img src="${API_URL}${data.data.profile_image_url}" alt="Profile">`;
            }
        }
    } catch (error) {
        console.error('Error loading hero:', error);
    }
}

async function saveHero(e) {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', document.getElementById('heroName').value);
    formData.append('title', document.getElementById('heroTitle').value);
    formData.append('subtitle', document.getElementById('heroSubtitle').value);
    formData.append('description', document.getElementById('heroDescription').value);
    
    const imageFile = document.getElementById('heroImage').files[0];
    if (imageFile) {
        formData.append('profileImage', imageFile);
    }

    try {
        const response = await fetch(`${API_URL}/api/cms/hero`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${authToken}` },
            body: formData
        });

        const data = await response.json();
        if (data.success) {
            showSuccess('Hero section saved successfully!');
            loadHero();
        } else {
            showError(data.error || 'Failed to save');
        }
    } catch (error) {
        showError('Error saving hero section');
    }
}

// About Section
async function loadAbout() {
    try {
        const data = await apiCall('/api/cms/about');
        if (data.success && data.data) {
            document.getElementById('aboutTitle').value = data.data.title || '';
            document.getElementById('aboutDescription').value = data.data.description || '';
            
            const stats = data.data.stats || [];
            const container = document.getElementById('statsContainer');
            container.innerHTML = '';
            stats.forEach((stat, index) => {
                container.appendChild(createStatElement(stat, index));
            });
        }
    } catch (error) {
        console.error('Error loading about:', error);
    }
}

function createStatElement(stat = { number: '', label: '' }, index) {
    const div = document.createElement('div');
    div.className = 'stat-item';
    div.innerHTML = `
        <input type="text" placeholder="Number" value="${stat.number || ''}" data-stat="number" data-index="${index}">
        <input type="text" placeholder="Label" value="${stat.label || ''}" data-stat="label" data-index="${index}">
        <button type="button" class="btn btn-danger btn-small" onclick="removeStat(this)">Remove</button>
    `;
    return div;
}

function addStat() {
    const container = document.getElementById('statsContainer');
    const index = container.children.length;
    container.appendChild(createStatElement({}, index));
}

function removeStat(btn) {
    btn.parentElement.remove();
}

async function saveAbout(e) {
    e.preventDefault();
    const stats = [];
    document.querySelectorAll('.stat-item').forEach(item => {
        const number = item.querySelector('[data-stat="number"]').value;
        const label = item.querySelector('[data-stat="label"]').value;
        if (number && label) {
            stats.push({ number, label });
        }
    });

    try {
        const data = await apiCall('/api/cms/about', {
            method: 'POST',
            body: JSON.stringify({
                title: document.getElementById('aboutTitle').value,
                description: document.getElementById('aboutDescription').value,
                stats
            })
        });

        if (data.success) {
            showSuccess('About section saved successfully!');
            loadAbout();
        } else {
            showError(data.error || 'Failed to save');
        }
    } catch (error) {
        showError('Error saving about section');
    }
}

// Skills
async function loadSkills() {
    try {
        const data = await apiCall('/api/cms/skills');
        if (data.success) {
            const container = document.getElementById('skillsList');
            container.innerHTML = '';
            
            data.data.forEach(skill => {
                const card = document.createElement('div');
                card.className = 'item-card';
                card.innerHTML = `
                    <div class="item-card-content">
                        <h3>${skill.icon || '💻'} ${skill.name}</h3>
                        <p>${skill.description || ''} | ${skill.category || 'Uncategorized'}</p>
                    </div>
                    <div class="item-card-actions">
                        <button class="btn btn-secondary btn-small" onclick="editSkill(${skill.id})">Edit</button>
                        <button class="btn btn-danger btn-small" onclick="deleteSkill(${skill.id})">Delete</button>
                    </div>
                `;
                container.appendChild(card);
            });
        }
    } catch (error) {
        console.error('Error loading skills:', error);
    }
}

function showAddSkillModal() {
    document.getElementById('skillModalTitle').textContent = 'Add Skill';
    document.getElementById('skillModalForm').reset();
    document.getElementById('skillId').value = '';
    document.getElementById('skillModal').style.display = 'block';
}

function editSkill(id) {
    apiCall(`/api/cms/skills`).then(data => {
        const skill = data.data.find(s => s.id === id);
        if (skill) {
            document.getElementById('skillModalTitle').textContent = 'Edit Skill';
            document.getElementById('skillId').value = skill.id;
            document.getElementById('skillName').value = skill.name;
            document.getElementById('skillDescription').value = skill.description || '';
            document.getElementById('skillIcon').value = skill.icon || '';
            document.getElementById('skillCategory').value = skill.category || '';
            document.getElementById('skillOrder').value = skill.order_index || 0;
            document.getElementById('skillModal').style.display = 'block';
        }
    });
}

async function saveSkill(e) {
    e.preventDefault();
    const id = document.getElementById('skillId').value;
    const skillData = {
        name: document.getElementById('skillName').value,
        description: document.getElementById('skillDescription').value,
        icon: document.getElementById('skillIcon').value,
        category: document.getElementById('skillCategory').value,
        order_index: parseInt(document.getElementById('skillOrder').value) || 0
    };

    try {
        let data;
        if (id) {
            data = await apiCall(`/api/cms/skills/${id}`, {
                method: 'PUT',
                body: JSON.stringify(skillData)
            });
        } else {
            data = await apiCall('/api/cms/skills', {
                method: 'POST',
                body: JSON.stringify(skillData)
            });
        }

        if (data.success) {
            showSuccess('Skill saved successfully!');
            closeModal('skillModal');
            loadSkills();
        } else {
            showError(data.error || 'Failed to save');
        }
    } catch (error) {
        showError('Error saving skill');
    }
}

async function deleteSkill(id) {
    if (!confirm('Are you sure you want to delete this skill?')) return;

    try {
        const data = await apiCall(`/api/cms/skills/${id}`, { method: 'DELETE' });
        if (data.success) {
            showSuccess('Skill deleted');
            loadSkills();
        }
    } catch (error) {
        showError('Error deleting skill');
    }
}

// Projects
async function loadProjects() {
    try {
        const data = await apiCall('/api/cms/projects');
        if (data.success) {
            const container = document.getElementById('projectsList');
            container.innerHTML = '';
            
            data.data.forEach(project => {
                const card = document.createElement('div');
                card.className = 'item-card';
                const imageHtml = project.image_url ? 
                    `<img src="${API_URL}${project.image_url}" style="max-width: 100px; border-radius: 8px; margin-right: 1rem;">` : '';
                card.innerHTML = `
                    <div class="item-card-content" style="display: flex; align-items: center;">
                        ${imageHtml}
                        <div>
                            <h3>${project.title} ${project.featured ? '⭐' : ''}</h3>
                            <p>${project.description || ''}</p>
                            <small>Tags: ${(project.tags || []).join(', ')}</small>
                        </div>
                    </div>
                    <div class="item-card-actions">
                        <button class="btn btn-secondary btn-small" onclick="editProject(${project.id})">Edit</button>
                        <button class="btn btn-danger btn-small" onclick="deleteProject(${project.id})">Delete</button>
                    </div>
                `;
                container.appendChild(card);
            });
        }
    } catch (error) {
        console.error('Error loading projects:', error);
    }
}

function showAddProjectModal() {
    document.getElementById('projectModalTitle').textContent = 'Add Project';
    document.getElementById('projectModalForm').reset();
    document.getElementById('projectId').value = '';
    document.getElementById('projectImagePreview').innerHTML = '';
    document.getElementById('projectModal').style.display = 'block';
}

function editProject(id) {
    apiCall(`/api/cms/projects`).then(data => {
        const project = data.data.find(p => p.id === id);
        if (project) {
            document.getElementById('projectModalTitle').textContent = 'Edit Project';
            document.getElementById('projectId').value = project.id;
            document.getElementById('projectTitle').value = project.title;
            document.getElementById('projectDescription').value = project.description || '';
            document.getElementById('projectUrl').value = project.project_url || '';
            document.getElementById('projectGithub').value = project.github_url || '';
            document.getElementById('projectTags').value = (project.tags || []).join(', ');
            document.getElementById('projectOrder').value = project.order_index || 0;
            document.getElementById('projectFeatured').checked = project.featured === 1;
            
            if (project.image_url) {
                document.getElementById('projectImagePreview').innerHTML = 
                    `<img src="${API_URL}${project.image_url}" style="max-width: 200px; border-radius: 8px;">`;
            }
            
            document.getElementById('projectModal').style.display = 'block';
        }
    });
}

async function saveProject(e) {
    e.preventDefault();
    const id = document.getElementById('projectId').value;
    const formData = new FormData();
    
    formData.append('title', document.getElementById('projectTitle').value);
    formData.append('description', document.getElementById('projectDescription').value);
    formData.append('project_url', document.getElementById('projectUrl').value);
    formData.append('github_url', document.getElementById('projectGithub').value);
    formData.append('tags', document.getElementById('projectTags').value.split(',').map(t => t.trim()).filter(t => t));
    formData.append('order_index', document.getElementById('projectOrder').value);
    formData.append('featured', document.getElementById('projectFeatured').checked);
    
    const imageFile = document.getElementById('projectImage').files[0];
    if (imageFile) {
        formData.append('image', imageFile);
    }

    try {
        let response;
        if (id) {
            response = await fetch(`${API_URL}/api/cms/projects/${id}`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${authToken}` },
                body: formData
            });
        } else {
            response = await fetch(`${API_URL}/api/cms/projects`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${authToken}` },
                body: formData
            });
        }

        const data = await response.json();
        if (data.success) {
            showSuccess('Project saved successfully!');
            closeModal('projectModal');
            loadProjects();
        } else {
            showError(data.error || 'Failed to save');
        }
    } catch (error) {
        showError('Error saving project');
    }
}

async function deleteProject(id) {
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
        const data = await apiCall(`/api/cms/projects/${id}`, { method: 'DELETE' });
        if (data.success) {
            showSuccess('Project deleted');
            loadProjects();
        }
    } catch (error) {
        showError('Error deleting project');
    }
}

// Contact Info
async function loadContact() {
    try {
        const data = await apiCall('/api/cms/contact');
        if (data.success && data.data) {
            document.getElementById('contactEmail').value = data.data.email || '';
            document.getElementById('contactPhone').value = data.data.phone || '';
            document.getElementById('contactLocation').value = data.data.location || '';
            document.getElementById('contactLinkedIn').value = data.data.linkedin_url || '';
            document.getElementById('contactGitHub').value = data.data.github_url || '';
            document.getElementById('contactTwitter').value = data.data.twitter_url || '';
            document.getElementById('contactWhatsApp').value = data.data.whatsapp_number || '';
        }
    } catch (error) {
        console.error('Error loading contact:', error);
    }
}

async function saveContact(e) {
    e.preventDefault();
    try {
        const data = await apiCall('/api/cms/contact', {
            method: 'POST',
            body: JSON.stringify({
                email: document.getElementById('contactEmail').value,
                phone: document.getElementById('contactPhone').value,
                location: document.getElementById('contactLocation').value,
                linkedin_url: document.getElementById('contactLinkedIn').value,
                github_url: document.getElementById('contactGitHub').value,
                twitter_url: document.getElementById('contactTwitter').value,
                whatsapp_number: document.getElementById('contactWhatsApp').value
            })
        });

        if (data.success) {
            showSuccess('Contact info saved successfully!');
            loadContact();
        } else {
            showError(data.error || 'Failed to save');
        }
    } catch (error) {
        showError('Error saving contact info');
    }
}

// Messages
async function loadMessages(filter = 'all') {
    try {
        const params = filter === 'all' ? '' : `?read=${filter === 'read'}`;
        const data = await apiCall(`/api/cms/messages${params}`);
        
        if (data.success) {
            const container = document.getElementById('messagesList');
            container.innerHTML = '';
            
            if (data.data.length === 0) {
                container.innerHTML = '<p>No messages found.</p>';
                return;
            }

            data.data.forEach(msg => {
                const card = document.createElement('div');
                card.className = `message-card ${msg.read ? '' : 'unread'}`;
                card.innerHTML = `
                    <div class="message-header">
                        <div>
                            <strong>${msg.name}</strong> <${msg.email}>
                        </div>
                        <div class="message-meta">
                            ${new Date(msg.created_at).toLocaleString()}
                        </div>
                    </div>
                    <div><strong>Subject:</strong> ${msg.subject || 'No subject'}</div>
                    <div style="margin-top: 1rem; white-space: pre-wrap;">${msg.message}</div>
                    <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                        ${!msg.read ? `<button class="btn btn-secondary btn-small" onclick="markAsRead(${msg.id})">Mark as Read</button>` : ''}
                        <button class="btn btn-danger btn-small" onclick="deleteMessage(${msg.id})">Delete</button>
                    </div>
                `;
                container.appendChild(card);
            });

            // Update unread count
            const unread = data.data.filter(m => !m.read).length;
            document.getElementById('unreadCount').textContent = unread || '';
        }
    } catch (error) {
        console.error('Error loading messages:', error);
    }
}

async function markAsRead(id) {
    try {
        const data = await apiCall(`/api/cms/messages/${id}/read`, { method: 'PUT' });
        if (data.success) {
            loadMessages(document.querySelector('.filter-btn.active').dataset.filter);
        }
    } catch (error) {
        showError('Error marking message as read');
    }
}

async function deleteMessage(id) {
    if (!confirm('Are you sure you want to delete this message?')) return;

    try {
        const data = await apiCall(`/api/cms/messages/${id}`, { method: 'DELETE' });
        if (data.success) {
            showSuccess('Message deleted');
            loadMessages(document.querySelector('.filter-btn.active').dataset.filter);
        }
    } catch (error) {
        showError('Error deleting message');
    }
}

// Settings
async function changePassword(e) {
    e.preventDefault();
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (newPassword !== confirmPassword) {
        showError('New passwords do not match');
        return;
    }

    try {
        const data = await apiCall('/api/admin/change-password', {
            method: 'POST',
            body: JSON.stringify({ currentPassword, newPassword })
        });

        if (data.success) {
            showSuccess('Password changed successfully!');
            document.getElementById('settingsForm').reset();
        } else {
            showError(data.error || 'Failed to change password');
        }
    } catch (error) {
        showError('Error changing password');
    }
}

// Utility Functions
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function showSuccess(message) {
    const div = document.createElement('div');
    div.className = 'success-message';
    div.textContent = message;
    div.style.display = 'block';
    document.querySelector('.main-content').insertBefore(div, document.querySelector('.main-content').firstChild);
    setTimeout(() => div.remove(), 3000);
}

function showError(message) {
    const div = document.createElement('div');
    div.className = 'error-message';
    div.textContent = message;
    div.style.display = 'block';
    document.querySelector('.main-content').insertBefore(div, document.querySelector('.main-content').firstChild);
    setTimeout(() => div.remove(), 3000);
}

async function loadAllContent() {
    await Promise.all([
        loadHero(),
        loadAbout(),
        loadSkills(),
        loadProjects(),
        loadContact(),
        loadMessages('all')
    ]);
}

// Make functions global for onclick handlers
window.editSkill = editSkill;
window.deleteSkill = deleteSkill;
window.showAddSkillModal = showAddSkillModal;
window.editProject = editProject;
window.deleteProject = deleteProject;
window.showAddProjectModal = showAddProjectModal;
window.markAsRead = markAsRead;
window.deleteMessage = deleteMessage;
window.addStat = addStat;
window.removeStat = removeStat;
window.closeModal = closeModal;

