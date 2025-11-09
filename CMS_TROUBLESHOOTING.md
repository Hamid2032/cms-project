# CMS Content Not Updating? - Troubleshooting Guide

## Quick Fixes

### 1. Refresh the Browser
After making changes in CMS:
- Press `Ctrl + F5` (Windows) or `Cmd + Shift + R` (Mac) for hard refresh
- Or close and reopen the browser tab

### 2. Check Browser Console
1. Open browser console: Press `F12`
2. Go to "Console" tab
3. Look for:
   - ✅ "CMS data received:" - Content is loading
   - ❌ Red errors - Something is wrong

### 3. Verify Server is Running
Make sure you see:
```
🚀 CMS Server is running on http://localhost:3000
```

### 4. Test API Directly
Open in browser: `http://localhost:3000/api/content`

You should see JSON data. If you see an error, the API isn't working.

### 5. Manual Refresh
In browser console (F12), type:
```javascript
refreshCMSContent()
```
Then press Enter. This forces content to reload.

## Common Issues

### Issue: "Failed to fetch" Error
**Solution:**
- Make sure server is running (`npm start`)
- Check if you're accessing `http://localhost:3000` (not file://)
- Verify port 3000 is not blocked

### Issue: Content Shows "null" or Empty
**Solution:**
- Make sure you've saved content in admin panel
- Check if content exists in database
- Verify API returns data at `/api/content`

### Issue: Changes Don't Appear
**Solution:**
1. Hard refresh: `Ctrl + F5`
2. Check browser cache settings
3. Try incognito/private window
4. Clear browser cache

### Issue: Some Sections Update, Others Don't
**Solution:**
- Check browser console for specific errors
- Verify all selectors match HTML structure
- Make sure content was saved in admin panel

## Testing Steps

1. **Save content in admin panel**
   - Go to admin panel
   - Make a change (e.g., update hero name)
   - Click "Save"
   - See success message

2. **Check API response**
   - Open: `http://localhost:3000/api/content`
   - Verify your changes are in the JSON

3. **Refresh website**
   - Go to: `http://localhost:3000`
   - Hard refresh: `Ctrl + F5`
   - Check if changes appear

4. **Check console**
   - Press `F12`
   - Look for "CMS data received"
   - Check for errors

## Debug Mode

To see detailed logs:
1. Open browser console (F12)
2. You'll see:
   - "Loading CMS content from: ..."
   - "CMS data received: ..."
   - "Content loaded successfully: ..."

If you don't see these, content isn't loading.

## Still Not Working?

1. **Restart server:**
   ```bash
   # Stop server (Ctrl + C)
   npm start
   ```

2. **Check database:**
   - File `portfolio.db` should exist
   - If corrupted, delete it and restart (creates fresh DB)

3. **Verify file structure:**
   - Make sure `script.js` has CMS loading code
   - Check `cms-server.js` is running (not `server.js`)

4. **Test in different browser:**
   - Try Chrome, Firefox, or Edge
   - Check if issue is browser-specific

## Quick Test

Run this in browser console (F12):
```javascript
fetch('/api/content')
  .then(r => r.json())
  .then(data => console.log('API Response:', data))
  .catch(err => console.error('API Error:', err));
```

This tests if the API is working.

