// CMS Backend Server
// Handles content management, authentication, and API endpoints

const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const session = require('express-session');
const dotenv = require('dotenv');
const db = require('./database');
const nodemailer = require('nodemailer');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Session middleware
app.use(session({
    secret: JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, httpOnly: true, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, 'uploads');
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'));
        }
    }
});

// Create uploads directory if it doesn't exist
const fs = require('fs');
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Email transporter (reuse from original server)
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Authentication middleware
function authenticateToken(req, res, next) {
    const token = req.headers['authorization']?.split(' ')[1] || req.session.token;
    
    if (!token) {
        return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ success: false, error: 'Invalid or expired token' });
        }
        req.user = user;
        next();
    });
}

// ==================== AUTHENTICATION ROUTES ====================

// Login
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ success: false, error: 'Username and password required' });
    }

    db.get('SELECT * FROM admins WHERE username = ?', [username], (err, admin) => {
        if (err) {
            return res.status(500).json({ success: false, error: 'Database error' });
        }

        if (!admin) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        if (!bcrypt.compareSync(password, admin.password)) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: admin.id, username: admin.username },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        req.session.token = token;

        res.json({
            success: true,
            token: token,
            user: { id: admin.id, username: admin.username, email: admin.email }
        });
    });
});

// Change password
app.post('/api/admin/change-password', authenticateToken, (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ success: false, error: 'Current and new password required' });
    }

    db.get('SELECT * FROM admins WHERE id = ?', [req.user.id], (err, admin) => {
        if (err || !admin) {
            return res.status(500).json({ success: false, error: 'Database error' });
        }

        if (!bcrypt.compareSync(currentPassword, admin.password)) {
            return res.status(401).json({ success: false, error: 'Current password is incorrect' });
        }

        const hashedPassword = bcrypt.hashSync(newPassword, 10);
        db.run('UPDATE admins SET password = ? WHERE id = ?', [hashedPassword, req.user.id], (err) => {
            if (err) {
                return res.status(500).json({ success: false, error: 'Failed to update password' });
            }

            res.json({ success: true, message: 'Password updated successfully' });
        });
    });
});

// ==================== CONTENT API ROUTES ====================

// Get all content (public)
app.get('/api/content', (req, res) => {
    const content = {};

    // Get hero
    db.get('SELECT * FROM hero ORDER BY id DESC LIMIT 1', (err, hero) => {
        content.hero = hero || null;

        // Get about
        db.get('SELECT * FROM about ORDER BY id DESC LIMIT 1', (err, about) => {
            content.about = about ? {
                ...about,
                stats: about.stats_json ? JSON.parse(about.stats_json) : []
            } : null;

            // Get skills
            db.all('SELECT * FROM skills ORDER BY order_index, id', (err, skills) => {
                content.skills = skills || [];

                // Get projects
                db.all('SELECT * FROM projects ORDER BY order_index, id', (err, projects) => {
                    content.projects = (projects || []).map(p => ({
                        ...p,
                        tags: p.tags_json ? JSON.parse(p.tags_json) : []
                    }));

                    // Get contact info
                    db.get('SELECT * FROM contact_info ORDER BY id DESC LIMIT 1', (err, contact) => {
                        content.contact = contact || null;

                        res.json({ success: true, data: content });
                    });
                });
            });
        });
    });
});

// ==================== CMS ADMIN ROUTES ====================

// Hero Section
app.get('/api/cms/hero', authenticateToken, (req, res) => {
    db.get('SELECT * FROM hero ORDER BY id DESC LIMIT 1', (err, hero) => {
        if (err) {
            return res.status(500).json({ success: false, error: 'Database error' });
        }
        res.json({ success: true, data: hero });
    });
});

app.post('/api/cms/hero', authenticateToken, upload.single('profileImage'), (req, res) => {
    const { name, title, subtitle, description } = req.body;
    const profileImageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    db.get('SELECT * FROM hero ORDER BY id DESC LIMIT 1', (err, existing) => {
        if (err) {
            return res.status(500).json({ success: false, error: 'Database error' });
        }

        if (existing) {
            // Update existing
            const imageUrl = profileImageUrl || existing.profile_image_url;
            db.run(
                'UPDATE hero SET name = ?, title = ?, subtitle = ?, description = ?, profile_image_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                [name, title, subtitle, description, imageUrl, existing.id],
                (err) => {
                    if (err) {
                        return res.status(500).json({ success: false, error: 'Failed to update hero' });
                    }
                    res.json({ success: true, message: 'Hero section updated' });
                }
            );
        } else {
            // Create new
            db.run(
                'INSERT INTO hero (name, title, subtitle, description, profile_image_url) VALUES (?, ?, ?, ?, ?)',
                [name, title, subtitle, description, profileImageUrl],
                (err) => {
                    if (err) {
                        return res.status(500).json({ success: false, error: 'Failed to create hero' });
                    }
                    res.json({ success: true, message: 'Hero section created' });
                }
            );
        }
    });
});

// About Section
app.get('/api/cms/about', authenticateToken, (req, res) => {
    db.get('SELECT * FROM about ORDER BY id DESC LIMIT 1', (err, about) => {
        if (err) {
            return res.status(500).json({ success: false, error: 'Database error' });
        }
        res.json({ 
            success: true, 
            data: about ? {
                ...about,
                stats: about.stats_json ? JSON.parse(about.stats_json) : []
            } : null
        });
    });
});

app.post('/api/cms/about', authenticateToken, (req, res) => {
    const { title, description, stats } = req.body;
    const statsJson = JSON.stringify(stats || []);

    db.get('SELECT * FROM about ORDER BY id DESC LIMIT 1', (err, existing) => {
        if (err) {
            return res.status(500).json({ success: false, error: 'Database error' });
        }

        if (existing) {
            db.run(
                'UPDATE about SET title = ?, description = ?, stats_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                [title, description, statsJson, existing.id],
                (err) => {
                    if (err) {
                        return res.status(500).json({ success: false, error: 'Failed to update about' });
                    }
                    res.json({ success: true, message: 'About section updated' });
                }
            );
        } else {
            db.run(
                'INSERT INTO about (title, description, stats_json) VALUES (?, ?, ?)',
                [title, description, statsJson],
                (err) => {
                    if (err) {
                        return res.status(500).json({ success: false, error: 'Failed to create about' });
                    }
                    res.json({ success: true, message: 'About section created' });
                }
            );
        }
    });
});

// Skills CRUD
app.get('/api/cms/skills', authenticateToken, (req, res) => {
    db.all('SELECT * FROM skills ORDER BY order_index, id', (err, skills) => {
        if (err) {
            return res.status(500).json({ success: false, error: 'Database error' });
        }
        res.json({ success: true, data: skills });
    });
});

app.post('/api/cms/skills', authenticateToken, (req, res) => {
    const { name, description, icon, category, order_index } = req.body;

    db.run(
        'INSERT INTO skills (name, description, icon, category, order_index) VALUES (?, ?, ?, ?, ?)',
        [name, description, icon, category, order_index || 0],
        function(err) {
            if (err) {
                return res.status(500).json({ success: false, error: 'Failed to create skill' });
            }
            res.json({ success: true, data: { id: this.lastID, name, description, icon, category } });
        }
    );
});

app.put('/api/cms/skills/:id', authenticateToken, (req, res) => {
    const { name, description, icon, category, order_index } = req.body;
    const id = req.params.id;

    db.run(
        'UPDATE skills SET name = ?, description = ?, icon = ?, category = ?, order_index = ? WHERE id = ?',
        [name, description, icon, category, order_index || 0, id],
        (err) => {
            if (err) {
                return res.status(500).json({ success: false, error: 'Failed to update skill' });
            }
            res.json({ success: true, message: 'Skill updated' });
        }
    );
});

app.delete('/api/cms/skills/:id', authenticateToken, (req, res) => {
    const id = req.params.id;

    db.run('DELETE FROM skills WHERE id = ?', [id], (err) => {
        if (err) {
            return res.status(500).json({ success: false, error: 'Failed to delete skill' });
        }
        res.json({ success: true, message: 'Skill deleted' });
    });
});

// Projects CRUD
app.get('/api/cms/projects', authenticateToken, (req, res) => {
    db.all('SELECT * FROM projects ORDER BY order_index, id', (err, projects) => {
        if (err) {
            return res.status(500).json({ success: false, error: 'Database error' });
        }
        res.json({ 
            success: true, 
            data: projects.map(p => ({
                ...p,
                tags: p.tags_json ? JSON.parse(p.tags_json) : []
            }))
        });
    });
});

app.post('/api/cms/projects', authenticateToken, upload.single('image'), (req, res) => {
    const { title, description, tags, project_url, github_url, order_index, featured } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const tagsJson = JSON.stringify(Array.isArray(tags) ? tags : []);

    db.run(
        'INSERT INTO projects (title, description, image_url, tags_json, project_url, github_url, order_index, featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [title, description, imageUrl, tagsJson, project_url, github_url, order_index || 0, featured ? 1 : 0],
        function(err) {
            if (err) {
                return res.status(500).json({ success: false, error: 'Failed to create project' });
            }
            res.json({ success: true, data: { id: this.lastID, title, description } });
        }
    );
});

app.put('/api/cms/projects/:id', authenticateToken, upload.single('image'), (req, res) => {
    const { title, description, tags, project_url, github_url, order_index, featured } = req.body;
    const id = req.params.id;
    const tagsJson = JSON.stringify(Array.isArray(tags) ? tags : []);

    db.get('SELECT * FROM projects WHERE id = ?', [id], (err, project) => {
        if (err || !project) {
            return res.status(404).json({ success: false, error: 'Project not found' });
        }

        const imageUrl = req.file ? `/uploads/${req.file.filename}` : project.image_url;

        db.run(
            'UPDATE projects SET title = ?, description = ?, image_url = ?, tags_json = ?, project_url = ?, github_url = ?, order_index = ?, featured = ? WHERE id = ?',
            [title, description, imageUrl, tagsJson, project_url, github_url, order_index || 0, featured ? 1 : 0, id],
            (err) => {
                if (err) {
                    return res.status(500).json({ success: false, error: 'Failed to update project' });
                }
                res.json({ success: true, message: 'Project updated' });
            }
        );
    });
});

app.delete('/api/cms/projects/:id', authenticateToken, (req, res) => {
    const id = req.params.id;

    db.run('DELETE FROM projects WHERE id = ?', [id], (err) => {
        if (err) {
            return res.status(500).json({ success: false, error: 'Failed to delete project' });
        }
        res.json({ success: true, message: 'Project deleted' });
    });
});

// Contact Info
app.get('/api/cms/contact', authenticateToken, (req, res) => {
    db.get('SELECT * FROM contact_info ORDER BY id DESC LIMIT 1', (err, contact) => {
        if (err) {
            return res.status(500).json({ success: false, error: 'Database error' });
        }
        res.json({ success: true, data: contact });
    });
});

app.post('/api/cms/contact', authenticateToken, (req, res) => {
    const { email, phone, location, linkedin_url, github_url, twitter_url, whatsapp_number } = req.body;

    db.get('SELECT * FROM contact_info ORDER BY id DESC LIMIT 1', (err, existing) => {
        if (err) {
            return res.status(500).json({ success: false, error: 'Database error' });
        }

        if (existing) {
            db.run(
                'UPDATE contact_info SET email = ?, phone = ?, location = ?, linkedin_url = ?, github_url = ?, twitter_url = ?, whatsapp_number = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                [email, phone, location, linkedin_url, github_url, twitter_url, whatsapp_number, existing.id],
                (err) => {
                    if (err) {
                        return res.status(500).json({ success: false, error: 'Failed to update contact info' });
                    }
                    res.json({ success: true, message: 'Contact info updated' });
                }
            );
        } else {
            db.run(
                'INSERT INTO contact_info (email, phone, location, linkedin_url, github_url, twitter_url, whatsapp_number) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [email, phone, location, linkedin_url, github_url, twitter_url, whatsapp_number],
                (err) => {
                    if (err) {
                        return res.status(500).json({ success: false, error: 'Failed to create contact info' });
                    }
                    res.json({ success: true, message: 'Contact info created' });
                }
            );
        }
    });
});

// Messages (Contact Form Submissions)
app.get('/api/cms/messages', authenticateToken, (req, res) => {
    const { read, limit = 50 } = req.query;
    let query = 'SELECT * FROM messages';
    const params = [];

    if (read !== undefined) {
        query += ' WHERE read = ?';
        params.push(read === 'true' ? 1 : 0);
    }

    query += ' ORDER BY created_at DESC LIMIT ?';
    params.push(parseInt(limit));

    db.all(query, params, (err, messages) => {
        if (err) {
            return res.status(500).json({ success: false, error: 'Database error' });
        }
        res.json({ success: true, data: messages });
    });
});

app.put('/api/cms/messages/:id/read', authenticateToken, (req, res) => {
    const id = req.params.id;

    db.run('UPDATE messages SET read = 1 WHERE id = ?', [id], (err) => {
        if (err) {
            return res.status(500).json({ success: false, error: 'Failed to mark as read' });
        }
        res.json({ success: true, message: 'Message marked as read' });
    });
});

app.delete('/api/cms/messages/:id', authenticateToken, (req, res) => {
    const id = req.params.id;

    db.run('DELETE FROM messages WHERE id = ?', [id], (err) => {
        if (err) {
            return res.status(500).json({ success: false, error: 'Failed to delete message' });
        }
        res.json({ success: true, message: 'Message deleted' });
    });
});

// Contact Form Submission (Public)
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                success: false,
                error: 'All fields are required'
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid email format'
            });
        }

        // Save to database
        db.run(
            'INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)',
            [name, email, subject, message],
            (err) => {
                if (err) {
                    console.error('Error saving message:', err);
                }
            }
        );

        // Send email
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.RECEIVER_EMAIL || process.env.EMAIL_USER,
            replyTo: email,
            subject: `Portfolio Contact: ${subject}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #6366f1;">New Contact Form Message</h2>
                    <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>From:</strong> ${name}</p>
                        <p><strong>Email:</strong> ${email}</p>
                        <p><strong>Subject:</strong> ${subject}</p>
                    </div>
                    <div style="background: #ffffff; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
                        <h3 style="color: #1f2937; margin-top: 0;">Message:</h3>
                        <p style="color: #4b5563; line-height: 1.6; white-space: pre-wrap;">${message}</p>
                    </div>
                    <p style="color: #6b7280; font-size: 12px; margin-top: 20px;">
                        This message was sent from your portfolio contact form.
                    </p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        res.status(200).json({
            success: true,
            message: 'Message sent successfully!'
        });

    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to send message. Please try again later.'
        });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        message: 'CMS Server is running',
        timestamp: new Date().toISOString()
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 CMS Server is running on http://localhost:${PORT}`);
    console.log(`📧 Email configured for: ${process.env.EMAIL_USER || 'Not configured'}`);
    console.log(`🔐 Default admin: username=admin, password=admin123`);
    console.log(`⚠️  IMPORTANT: Change default password after first login!`);
});

