// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
    });
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Navbar background on scroll
const navbar = document.querySelector('.navbar');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
    }
    
    lastScroll = currentScroll;
});

// Active navigation link highlighting
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

function highlightActiveSection() {
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

window.addEventListener('scroll', highlightActiveSection);

// Backend API Configuration
// Update this URL if your backend is hosted elsewhere
const API_URL = window.location.origin; // Uses same origin (localhost:3000 or your domain)
// For production, you might want to use: const API_URL = 'https://your-backend-domain.com';

// Form submission handler
const contactForm = document.querySelector('.contact-form');

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Get form values
    const nameInput = contactForm.querySelector('input[type="text"]');
    const emailInput = contactForm.querySelector('input[type="email"]');
    const subjectInput = contactForm.querySelectorAll('input[type="text"]')[1];
    const messageInput = contactForm.querySelector('textarea');
    
    const name = nameInput.value;
    const email = emailInput.value;
    const subject = subjectInput.value;
    const message = messageInput.value;
    
    // Show loading state
    const submitButton = contactForm.querySelector('button[type="submit"]');
    const originalButtonText = submitButton.textContent;
    submitButton.textContent = 'Sending...';
    submitButton.disabled = true;
    
    try {
        // Send data to backend API
        const response = await fetch(`${API_URL}/api/contact`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: name,
                email: email,
                subject: subject,
                message: message
            })
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            // Success message
            alert(`✅ Thank you, ${name}! Your message has been sent successfully. I'll get back to you soon at ${email}.`);
            
            // Reset form
            contactForm.reset();
        } else {
            // Error from backend
            throw new Error(data.error || 'Failed to send message');
        }
    } catch (error) {
        // Error handling
        console.error('Backend API Error:', error);
        
        // More detailed error message
        let errorMessage = '❌ Sorry, there was an error sending your message.';
        
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            errorMessage += '\n\n⚠️ Backend server is not running!\n\nPlease:\n1. Open terminal in project folder\n2. Run: npm start\n3. Then try again';
        } else if (error.message) {
            errorMessage += `\n\nError: ${error.message}`;
        }
        
        alert(errorMessage);
    } finally {
        // Restore button state
        submitButton.textContent = originalButtonText;
        submitButton.disabled = false;
    }
});

// Animate elements on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const animateElements = document.querySelectorAll('.skill-card, .project-card, .stat-item');
    
    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Add active class to nav links with CSS
const style = document.createElement('style');
style.textContent = `
    .nav-link.active {
        color: var(--primary-color);
    }
    .nav-link.active::after {
        width: 100%;
    }
`;
document.head.appendChild(style);

// ==================== CMS CONTENT LOADING ====================

//const API_URL = window.location.origin;

// Load all content from CMS
async function loadCMSContent() {
    try {
        console.log('Loading CMS content from:', `${API_URL}/api/content`);
        const response = await fetch(`${API_URL}/api/content`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('CMS data received:', data);

        if (data.success && data.data) {
            const content = data.data;
            console.log('Content loaded successfully:', content);

            // Load Hero Section
            if (content.hero) {
                const heroTitle = document.querySelector('.hero-title');
                const heroSubtitle = document.querySelector('.hero-subtitle');
                const heroDescription = document.querySelector('.hero-description');
                
                if (heroTitle && content.hero.name) {
                    heroTitle.innerHTML = `Hi, I'm <span class="highlight">${content.hero.name}</span>`;
                }
                if (heroSubtitle && content.hero.title) {
                    heroSubtitle.textContent = content.hero.title;
                }
                if (heroDescription && content.hero.description) {
                    heroDescription.textContent = content.hero.description;
                }
                if (content.hero.profile_image_url) {
                    const profileImage = document.querySelector('.profile-image');
                    if (profileImage) {
                        profileImage.style.backgroundImage = `url(${API_URL}${content.hero.profile_image_url})`;
                        profileImage.style.backgroundSize = 'cover';
                        profileImage.style.backgroundPosition = 'center';
                    }
                }
            }

            // Load About Section
            if (content.about) {
                const aboutText = document.querySelector('.about-text');
                if (aboutText && content.about.description) {
                    // Split by newlines and create paragraphs
                    const paragraphs = content.about.description.split('\n').filter(p => p.trim());
                    aboutText.innerHTML = paragraphs.map(p => `<p>${p.trim()}</p>`).join('');
                }

                // Load Stats
                if (content.about.stats && content.about.stats.length > 0) {
                    const statsContainer = document.querySelector('.about-stats');
                    if (statsContainer) {
                        statsContainer.innerHTML = content.about.stats.map(stat => `
                            <div class="stat-item">
                                <div class="stat-number">${stat.number}</div>
                                <div class="stat-label">${stat.label}</div>
                            </div>
                        `).join('');
                    }
                }
            }

            // Load Skills
            if (content.skills && content.skills.length > 0) {
                const skillsGrid = document.querySelector('.skills-grid');
                if (skillsGrid) {
                    skillsGrid.innerHTML = content.skills.map(skill => `
                        <div class="skill-card">
                            <div class="skill-icon">${skill.icon || '💻'}</div>
                            <h3 class="skill-name">${skill.name}</h3>
                            <p class="skill-description">${skill.description || ''}</p>
                        </div>
                    `).join('');
                }
            }

            // Load Projects
            if (content.projects && content.projects.length > 0) {
                const projectsGrid = document.querySelector('.projects-grid');
                if (projectsGrid) {
                    projectsGrid.innerHTML = content.projects.map(project => `
                        <div class="project-card">
                            <div class="project-image" style="background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); ${project.image_url ? `background-image: url(${API_URL}${project.image_url}); background-size: cover;` : ''}">
                                <div class="project-overlay">
                                    ${project.project_url ? `<a href="${project.project_url}" class="project-link" target="_blank">View Project</a>` : ''}
                                </div>
                            </div>
                            <div class="project-info">
                                <h3 class="project-title">${project.title}</h3>
                                <p class="project-description">${project.description || ''}</p>
                                <div class="project-tags">
                                    ${(project.tags || []).map(tag => `<span class="tag">${tag}</span>`).join('')}
                                </div>
                            </div>
                        </div>
                    `).join('');
                }
            }

            // Load Contact Info
            if (content.contact) {
                // Find contact items by their icon context
                const contactItems = document.querySelectorAll('.contact-item');
                const linkedinLink = document.querySelector('a[aria-label="LinkedIn"]');
                const githubLink = document.querySelector('a[aria-label="GitHub"]');
                const twitterLink = document.querySelector('a[aria-label="Twitter"]');
                const whatsappLink = document.querySelector('a[aria-label="WhatsApp"]');

                // Email (first contact-item with 📧 icon)
                if (contactItems[0] && content.contact.email) {
                    const emailP = contactItems[0].querySelector('p');
                    if (emailP) emailP.textContent = content.contact.email;
                }
                
                // Phone (second contact-item with 📱 icon)
                if (contactItems[1] && content.contact.phone) {
                    const phoneP = contactItems[1].querySelector('p');
                    if (phoneP) phoneP.textContent = content.contact.phone;
                }
                
                // Location (third contact-item with 📍 icon)
                if (contactItems[2] && content.contact.location) {
                    const locationP = contactItems[2].querySelector('p');
                    if (locationP) locationP.textContent = content.contact.location;
                }
                
                if (linkedinLink && content.contact.linkedin_url) {
                    linkedinLink.href = content.contact.linkedin_url;
                }
                if (githubLink && content.contact.github_url) {
                    githubLink.href = content.contact.github_url;
                }
                if (twitterLink && content.contact.twitter_url) {
                    twitterLink.href = content.contact.twitter_url;
                }
                if (whatsappLink && content.contact.whatsapp_number) {
                    whatsappLink.href = `https://wa.me/${content.contact.whatsapp_number}`;
                }
            }
        } else {
            console.warn('CMS returned unsuccessful response:', data);
        }
    } catch (error) {
        console.error('Error loading CMS content:', error);
        console.error('Error details:', error.message);
        // If CMS fails, keep default content
    }
}

// Load CMS content when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadCMSContent();
});

// Also reload content when page becomes visible (in case user switches tabs)
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        console.log('Page visible, reloading CMS content...');
        loadCMSContent();
    }
});

// Add manual refresh function (can be called from console)
window.refreshCMSContent = loadCMSContent;

