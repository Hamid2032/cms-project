# Portfolio CMS - Complete Guide

## 🎉 What You Have Now

A **full-featured Content Management System (CMS)** for your portfolio website! You can now manage all your content through a beautiful admin panel without touching code.

## 📋 Features

✅ **Admin Authentication** - Secure login system  
✅ **Hero Section Management** - Update name, title, description, profile image  
✅ **About Section** - Edit description and statistics  
✅ **Skills Management** - Add, edit, delete skills with categories  
✅ **Projects Portfolio** - Manage projects with images, tags, and links  
✅ **Contact Information** - Update all contact details  
✅ **Message Management** - View and manage contact form submissions  
✅ **Image Uploads** - Upload and manage images  
✅ **Dynamic Frontend** - Website automatically updates when you change content  

## 🚀 Quick Start

### Step 1: Install Dependencies

```bash
npm install
```

This installs:
- SQLite3 (database)
- bcryptjs (password hashing)
- jsonwebtoken (authentication)
- multer (file uploads)
- express-session (sessions)

### Step 2: Start the CMS Server

```bash
npm start
```

You should see:
```
🚀 CMS Server is running on http://localhost:3000
🔐 Default admin: username=admin, password=admin123
⚠️  IMPORTANT: Change default password after first login!
```

### Step 3: Access Admin Panel

1. Open: `http://localhost:3000/admin.html`
2. Login with:
   - **Username:** `admin`
   - **Password:** `admin123`
3. **IMPORTANT:** Change the password immediately in Settings!

### Step 4: View Your Website

Open: `http://localhost:3000` to see your portfolio

---

## 📁 File Structure

```
your-project/
├── admin.html          # Admin panel interface
├── admin.css           # Admin panel styles
├── admin.js            # Admin panel JavaScript
├── cms-server.js       # CMS backend server
├── database.js         # Database setup
├── index.html          # Your portfolio website
├── script.js           # Frontend JavaScript (loads CMS content)
├── styles.css          # Website styles
├── portfolio.db        # SQLite database (auto-created)
└── uploads/            # Uploaded images folder
```

---

## 🎯 How to Use the CMS

### 1. Hero Section

**Location:** Admin Panel → Hero Section

**What you can edit:**
- Your name
- Professional title
- Subtitle
- Description
- Profile image (upload new image)

**How:**
1. Go to Hero Section in admin panel
2. Fill in the fields
3. Upload a profile image (optional)
4. Click "Save Hero Section"

### 2. About Section

**Location:** Admin Panel → About

**What you can edit:**
- Title
- Description (supports multiple paragraphs)
- Statistics (e.g., "50+ Projects", "3+ Years Experience")

**How:**
1. Go to About section
2. Enter title and description
3. Click "+ Add Stat" to add statistics
4. Fill in number and label for each stat
5. Click "Save About Section"

### 3. Skills

**Location:** Admin Panel → Skills

**What you can do:**
- Add new skills
- Edit existing skills
- Delete skills
- Organize by category
- Set display order

**How to add:**
1. Click "+ Add New Skill"
2. Fill in:
   - Skill Name (e.g., "React")
   - Description
   - Icon (emoji like 💻)
   - Category (e.g., "Frontend")
   - Order (for sorting)
3. Click "Save"

### 4. Projects

**Location:** Admin Panel → Projects

**What you can do:**
- Add projects with images
- Edit project details
- Delete projects
- Mark as featured
- Add tags
- Set project and GitHub URLs

**How to add:**
1. Click "+ Add New Project"
2. Fill in:
   - Title
   - Description
   - Upload image
   - Project URL (live link)
   - GitHub URL
   - Tags (comma separated)
   - Order
   - Featured checkbox
3. Click "Save"

### 5. Contact Information

**Location:** Admin Panel → Contact Info

**What you can edit:**
- Email address
- Phone number
- Location
- LinkedIn URL
- GitHub URL
- Twitter URL
- WhatsApp number

**How:**
1. Go to Contact Info
2. Update all fields
3. Click "Save Contact Info"

### 6. Messages

**Location:** Admin Panel → Messages

**What you can do:**
- View all contact form submissions
- Filter by read/unread
- Mark messages as read
- Delete messages

**Features:**
- Unread messages are highlighted
- Shows sender name, email, subject, and message
- Timestamp for each message

### 7. Settings

**Location:** Admin Panel → Settings

**What you can do:**
- Change admin password

**How:**
1. Enter current password
2. Enter new password (minimum 6 characters)
3. Confirm new password
4. Click "Change Password"

---

## 🔐 Security

### Default Credentials

**⚠️ IMPORTANT:** Change these immediately!

- **Username:** `admin`
- **Password:** `admin123`

### Password Requirements

- Minimum 6 characters
- Use a strong password
- Change it regularly

### Authentication

- Uses JWT (JSON Web Tokens)
- Tokens expire after 24 hours
- Secure password hashing with bcrypt

---

## 💾 Database

### SQLite Database

- File: `portfolio.db` (auto-created)
- Location: Project root folder
- No setup required!

### Tables

- `admins` - Admin users
- `hero` - Hero section content
- `about` - About section content
- `skills` - Skills list
- `projects` - Projects portfolio
- `contact_info` - Contact information
- `messages` - Contact form submissions

### Backup

To backup your database:
```bash
# Copy portfolio.db to a safe location
cp portfolio.db portfolio-backup.db
```

---

## 📤 Image Uploads

### Supported Formats

- JPEG/JPG
- PNG
- GIF
- WebP

### Size Limit

- Maximum: 5MB per image

### Storage

- Images stored in: `uploads/` folder
- Automatically served at: `/uploads/filename.jpg`

### Tips

- Use optimized images for faster loading
- Recommended size: 800x600px for project images
- Use square images (1:1) for profile pictures

---

## 🔄 How Content Updates Work

1. **You edit content** in admin panel
2. **Content is saved** to database
3. **Frontend fetches** content from API
4. **Website updates** automatically

The frontend loads content when the page loads, so changes appear immediately after refreshing.

---

## 🌐 API Endpoints

### Public Endpoints

- `GET /api/content` - Get all website content
- `POST /api/contact` - Submit contact form

### Admin Endpoints (Require Authentication)

- `POST /api/admin/login` - Admin login
- `POST /api/admin/change-password` - Change password
- `GET /api/cms/hero` - Get hero content
- `POST /api/cms/hero` - Update hero
- `GET /api/cms/about` - Get about content
- `POST /api/cms/about` - Update about
- `GET /api/cms/skills` - Get all skills
- `POST /api/cms/skills` - Create skill
- `PUT /api/cms/skills/:id` - Update skill
- `DELETE /api/cms/skills/:id` - Delete skill
- Similar endpoints for projects, contact, messages

---

## 🐛 Troubleshooting

### "Cannot connect to server"

- Make sure `npm start` is running
- Check if port 3000 is available
- Verify server console for errors

### "Login failed"

- Check username/password
- Default: `admin` / `admin123`
- Make sure database is initialized

### "Image upload failed"

- Check file size (max 5MB)
- Verify file format (images only)
- Check `uploads/` folder exists

### "Content not updating"

- Refresh the browser
- Check browser console (F12) for errors
- Verify API is returning data

### Database errors

- Delete `portfolio.db` and restart server (creates fresh database)
- Check file permissions
- Make sure SQLite3 is installed

---

## 🚀 Deployment

### Environment Variables

Add to your `.env` file:
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
RECEIVER_EMAIL=your-email@gmail.com
PORT=3000
JWT_SECRET=your-secret-key-change-this
```

### Important for Production

1. **Change JWT_SECRET** - Use a strong random string
2. **Change default password** - Immediately after deployment
3. **Use HTTPS** - For secure authentication
4. **Backup database** - Regularly backup `portfolio.db`
5. **Secure uploads** - Validate file uploads

### Deployment Platforms

**Railway / Render:**
- Upload your project
- Set environment variables
- Deploy automatically

**VPS:**
- Install Node.js
- Use PM2 to run server
- Set up reverse proxy (Nginx)
- Configure SSL

---

## 📝 Tips & Best Practices

1. **Regular Backups** - Backup your database regularly
2. **Strong Passwords** - Use complex passwords
3. **Optimize Images** - Compress images before uploading
4. **Test Changes** - Preview changes before publishing
5. **Keep Updated** - Update dependencies regularly
6. **Monitor Messages** - Check messages regularly
7. **Organize Content** - Use categories and tags effectively

---

## 🎓 Next Steps

You can enhance the CMS by:
- Adding blog posts section
- Adding testimonials
- Adding analytics
- Adding export/import functionality
- Adding multiple admin users
- Adding content versioning
- Adding rich text editor

---

## 📞 Support

If you encounter issues:
1. Check server console for errors
2. Check browser console (F12)
3. Verify database file exists
4. Check file permissions
5. Review this guide

---

**Enjoy your new CMS! 🎉**

