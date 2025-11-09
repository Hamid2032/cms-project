# Backend Setup Guide

This guide explains how the custom backend works and how to set it up.

## 📋 What We Built

We replaced EmailJS with a **custom Node.js backend** that:
- Receives contact form submissions
- Validates the data
- Sends emails directly using Nodemailer
- Provides better control and customization

## 🏗️ Architecture Overview

```
Frontend (index.html) 
    ↓ (sends form data)
Backend API (server.js)
    ↓ (validates & processes)
Nodemailer (sends email)
    ↓
Your Email Inbox
```

## 📁 Files Created

1. **server.js** - Main backend server
2. **package.json** - Dependencies and scripts
3. **.env** - Environment variables (email credentials)
4. **.gitignore** - Excludes sensitive files from git

## 🚀 Setup Instructions

### Step 1: Install Node.js

1. Download Node.js from [nodejs.org](https://nodejs.org/)
2. Install it (includes npm)
3. Verify installation:
   ```bash
   node --version
   npm --version
   ```

### Step 2: Install Dependencies

Open terminal in your project folder and run:

```bash
npm install
```

This installs:
- **express** - Web server framework
- **nodemailer** - Email sending library
- **cors** - Allows frontend to make requests
- **dotenv** - Manages environment variables

### Step 3: Configure Email

#### For Gmail:

1. Go to [Google Account Settings](https://myaccount.google.com/)
2. Enable **2-Step Verification**
3. Go to [App Passwords](https://myaccount.google.com/apppasswords)
4. Generate a new app password for "Mail"
5. Copy the 16-character password

#### For Outlook:

1. Go to [Microsoft Account Security](https://account.microsoft.com/security)
2. Enable **Two-step verification**
3. Generate an app password
4. Use your regular email password or the app password

### Step 4: Create .env File

Create a file named `.env` in your project root:

```env
# Your email address (the one that will send emails)
EMAIL_USER=hamidmehmoodafridi@gmail.com

# Your email app password (NOT your regular password)
# For Gmail: Use the 16-character app password from Step 3
EMAIL_PASS=your-16-character-app-password

# Email address to receive contact form messages
# Usually the same as EMAIL_USER
RECEIVER_EMAIL=hamidmehmoodafridi@gmail.com

# Server Port (optional, defaults to 3000)
PORT=3000
```

**⚠️ Important:** Never commit `.env` to git! It contains sensitive information.

### Step 5: Start the Server

```bash
npm start
```

Or for development (auto-restarts on changes):
```bash
npm run dev
```

You should see:
```
🚀 Server is running on http://localhost:3000
📧 Email configured for: hamidmehmoodafridi@gmail.com
✅ Email server is ready to send messages
```

### Step 6: Test the Contact Form

1. Open `http://localhost:3000` in your browser
2. Fill out the contact form
3. Submit it
4. Check your email inbox!

## 🔧 How It Works

### 1. Frontend (script.js)

When user submits the form:
```javascript
// Sends POST request to backend
fetch('/api/contact', {
    method: 'POST',
    body: JSON.stringify({ name, email, subject, message })
})
```

### 2. Backend (server.js)

**API Endpoint:** `POST /api/contact`

**What it does:**
1. Receives form data
2. Validates all fields
3. Validates email format
4. Creates email using Nodemailer
5. Sends email to your inbox
6. Returns success/error response

**Email Format:**
- **From:** Your email (EMAIL_USER)
- **To:** Your email (RECEIVER_EMAIL)
- **Reply-To:** Sender's email (so you can reply directly)
- **Subject:** "Portfolio Contact: [subject]"
- **Body:** HTML formatted with all form data

### 3. Email Sending (Nodemailer)

Uses SMTP to send emails:
- Gmail: Uses Gmail's SMTP server
- Outlook: Uses Outlook's SMTP server
- Other providers: Configurable in server.js

## 🌐 Deployment

### Option 1: Deploy to Heroku (Free)

1. Install Heroku CLI
2. Login: `heroku login`
3. Create app: `heroku create your-app-name`
4. Set environment variables:
   ```bash
   heroku config:set EMAIL_USER=your-email@gmail.com
   heroku config:set EMAIL_PASS=your-app-password
   heroku config:set RECEIVER_EMAIL=your-email@gmail.com
   ```
5. Deploy: `git push heroku main`

### Option 2: Deploy to Railway

1. Sign up at [railway.app](https://railway.app)
2. Create new project
3. Connect GitHub repository
4. Add environment variables in settings
5. Deploy automatically

### Option 3: Deploy to VPS (DigitalOcean, AWS, etc.)

1. Set up Node.js on server
2. Install PM2: `npm install -g pm2`
3. Start server: `pm2 start server.js`
4. Set up reverse proxy (Nginx)
5. Configure domain

## 🔒 Security Features

1. **Input Validation** - Checks all required fields
2. **Email Validation** - Validates email format
3. **CORS** - Only allows requests from your frontend
4. **Environment Variables** - Keeps credentials secure
5. **Error Handling** - Prevents information leakage

## 🐛 Troubleshooting

### "Email configuration error"
- Check your `.env` file exists
- Verify EMAIL_USER and EMAIL_PASS are correct
- For Gmail, make sure you're using an app password, not your regular password

### "Failed to send message"
- Check your internet connection
- Verify email credentials are correct
- Check spam folder
- Look at server console for error messages

### "CORS error"
- Make sure backend is running
- Check API_URL in script.js matches your backend URL
- Verify CORS is enabled in server.js

### Port already in use
- Change PORT in `.env` file
- Or kill the process using port 3000

## 📊 API Endpoints

### POST /api/contact
Sends contact form email

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "Hello",
  "message": "This is a test message"
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "Message sent successfully!"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "All fields are required"
}
```

### GET /api/health
Health check endpoint

**Response:**
```json
{
  "status": "ok",
  "message": "Server is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 🎯 Advantages Over EmailJS

1. **Full Control** - You own the code
2. **No Limits** - No monthly email limits
3. **Customization** - Easy to modify email format
4. **Privacy** - Data stays on your server
5. **Cost** - Free (just hosting costs)
6. **Flexibility** - Can add features like database storage

## 📝 Next Steps

You can enhance the backend by:
- Adding database to store messages
- Adding rate limiting
- Adding email templates
- Adding notification system
- Adding admin dashboard

---

**Need help?** Check the server console for error messages or review the code comments in `server.js`.

