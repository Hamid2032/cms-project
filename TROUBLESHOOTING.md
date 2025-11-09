# Troubleshooting Guide

## ❌ Error: "Sorry, there was an error sending your message"

This error means the frontend can't reach the backend server. Follow these steps:

## ✅ Step-by-Step Fix

### Step 1: Check if Backend Server is Running

**Open terminal/command prompt in your project folder and run:**
```bash
npm start
```

You should see:
```
🚀 Server is running on http://localhost:3000
📧 Email configured for: hamidmehmoodafridi@gmail.com
✅ Email server is ready to send messages
```

**If you see errors:**
- "Cannot find module 'express'" → Run `npm install` first
- "Email configuration error" → Check Step 2

### Step 2: Create .env File

Create a file named `.env` in your project root folder with:

```env
EMAIL_USER=hamidmehmoodafridi@gmail.com
EMAIL_PASS=your-gmail-app-password-here
RECEIVER_EMAIL=hamidmehmoodafridi@gmail.com
PORT=3000
```

**Important:** Replace `your-gmail-app-password-here` with your actual Gmail App Password.

### Step 3: Get Gmail App Password

1. Go to: https://myaccount.google.com/apppasswords
2. Sign in with your Gmail account
3. Select "Mail" and "Other (Custom name)"
4. Enter "Portfolio Backend"
5. Click "Generate"
6. Copy the 16-character password (no spaces)
7. Paste it in `.env` file as `EMAIL_PASS`

### Step 4: Install Dependencies (if not done)

```bash
npm install
```

### Step 5: Access Website Through Server

**❌ DON'T:** Open `index.html` directly in browser
**✅ DO:** Open `http://localhost:3000` in browser

The backend server serves your website, so you must access it through the server URL.

### Step 6: Test the Form

1. Make sure server is running (Step 1)
2. Open `http://localhost:3000` in browser
3. Fill out contact form
4. Submit

## 🔍 Common Issues

### Issue 1: "Cannot find module"
**Solution:** Run `npm install` in project folder

### Issue 2: "Email configuration error"
**Solution:** 
- Check `.env` file exists
- Verify EMAIL_USER and EMAIL_PASS are correct
- Make sure you're using App Password, not regular password

### Issue 3: "Failed to fetch" or CORS error
**Solution:**
- Make sure backend server is running
- Access website at `http://localhost:3000`, not file://
- Check browser console (F12) for specific error

### Issue 4: Port 3000 already in use
**Solution:**
- Change PORT in `.env` to another number (e.g., 3001)
- Or close the program using port 3000

### Issue 5: Form submits but no email received
**Solution:**
- Check spam folder
- Verify RECEIVER_EMAIL in `.env`
- Check server console for error messages
- Verify Gmail App Password is correct

## 🧪 Test Backend is Working

1. Start server: `npm start`
2. Open browser: `http://localhost:3000/api/health`
3. You should see: `{"status":"ok","message":"Server is running",...}`

If this works, backend is running correctly!

## 📝 Quick Checklist

- [ ] Node.js installed (`node --version`)
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created with correct credentials
- [ ] Gmail App Password generated and added to `.env`
- [ ] Backend server running (`npm start`)
- [ ] Website accessed at `http://localhost:3000` (not file://)
- [ ] Browser console checked for errors (F12)

## 🆘 Still Not Working?

1. **Check server console** - Look for error messages
2. **Check browser console** (F12) - Look for network errors
3. **Verify .env file** - Make sure it's in the project root
4. **Test API directly** - Visit `http://localhost:3000/api/health`

If still having issues, share the error message from:
- Server console (terminal)
- Browser console (F12 → Console tab)

