# EmailJS Setup Guide

This guide will help you configure EmailJS to receive contact form messages in your email.

## Step 1: Sign Up for EmailJS

1. Go to [https://www.emailjs.com](https://www.emailjs.com)
2. Click "Sign Up" (it's free - 200 emails/month)
3. Create an account using your email or Google account

## Step 2: Add Email Service

1. After logging in, go to **Email Services** in the dashboard
2. Click **Add New Service**
3. Choose your email provider:
   - **Gmail** (recommended for beginners)
   - **Outlook**
   - **Yahoo**
   - Or any other SMTP service
4. Follow the instructions to connect your email
5. **Save your Service ID** (you'll need this later)

## Step 3: Create Email Template

1. Go to **Email Templates** in the dashboard
2. Click **Create New Template**
3. Use this template structure:

**Subject:** New Contact Form Message from {{from_name}}

**Content:**
```
You have received a new message from your portfolio website.

From: {{from_name}}
Email: {{from_email}}
Subject: {{subject}}

Message:
{{message}}

---
This message was sent from your portfolio contact form.
```

4. **Save your Template ID** (you'll need this later)

## Step 4: Get Your Public Key

1. Go to **Account** → **General**
2. Find your **Public Key**
3. **Copy it** (you'll need this later)

## Step 5: Update Your Code

1. Open `script.js` in your project
2. Find these lines (around line 77-79):
   ```javascript
   const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY_HERE';
   const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID_HERE';
   const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID_HERE';
   ```

3. Replace the placeholder values:
   - `YOUR_PUBLIC_KEY_HERE` → Your Public Key from Step 4
   - `YOUR_SERVICE_ID_HERE` → Your Service ID from Step 2
   - `YOUR_TEMPLATE_ID_HERE` → Your Template ID from Step 3

4. Also update your email address (around line 127):
   ```javascript
   to_email: 'your.email@example.com' // Change this to your actual email
   ```

## Example:

```javascript
const EMAILJS_PUBLIC_KEY = 'abc123xyz789';
const EMAILJS_SERVICE_ID = 'service_gmail123';
const EMAILJS_TEMPLATE_ID = 'template_abc456';
```

And in the emailjs.send() function:
```javascript
to_email: 'john.doe@gmail.com' // Your actual email
```

## Step 6: Test It!

1. Open your website in a browser
2. Fill out the contact form
3. Submit it
4. Check your email inbox - you should receive the message!

## Troubleshooting

**Problem:** Form shows "EmailJS is not configured yet!"
- **Solution:** Make sure you've replaced all three placeholder values in `script.js`

**Problem:** Error when submitting form
- **Solution:** 
  - Check browser console (F12) for error messages
  - Verify your Service ID, Template ID, and Public Key are correct
  - Make sure your email service is connected in EmailJS dashboard

**Problem:** Not receiving emails
- **Solution:**
  - Check spam folder
  - Verify your email service is active in EmailJS
  - Check EmailJS dashboard for delivery status

## Free Tier Limits

- **200 emails per month** (free tier)
- If you need more, consider upgrading to a paid plan

## Security Note

The Public Key is safe to use in frontend code. It's designed to be public. However, never share your Private Key or API secrets.

---

Need help? Check the [EmailJS Documentation](https://www.emailjs.com/docs/) or their support.


