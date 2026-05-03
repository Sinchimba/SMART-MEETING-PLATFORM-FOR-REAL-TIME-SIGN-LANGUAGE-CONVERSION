# Complete Setup & Running Guide

## 📋 Prerequisites

- **Node.js** v14+ (download from [nodejs.org](https://nodejs.org))
- **MongoDB** local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- **npm** (comes with Node.js)
- **Chrome/Firefox** browser (for WebRTC)
- **Git** (optional, for version control)

---

## 🚀 Step 1: Install MongoDB (Local)

### macOS
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install -y mongodb
sudo systemctl start mongodb
```

### Windows
Download installer from [MongoDB Download Center](https://www.mongodb.com/try/download/community)

### Or Use MongoDB Atlas (Cloud - Recommended)
1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create free account
3. Create cluster
4. Get connection string
5. Update in `backend/.env`

**Verify MongoDB is Running:**
```bash
mongosh
# or
mongo
# If it connects, you're good!
```

---

## 🔧 Step 2: Backend Setup

### Navigate to Backend
```bash
cd backend
```

### Install Dependencies
```bash
npm install
```

**Expected output:**
```
added 86 packages in 2.5s
```

### Configure Environment

Edit `backend/.env`:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/smart-meeting
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your-super-secret-key-change-in-production
NODE_ENV=development
```

**For MongoDB Atlas:**
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/smart-meeting?retryWrites=true&w=majority
```

### Start Backend Server
```bash
npm run dev
```

**Expected output:**
```
Server running on port 3000
MongoDB connected
Frontend URL: http://localhost:5173
```

✅ **Backend is ready!** Keep this terminal open.

---

## 🎨 Step 3: Frontend Setup

### Open New Terminal & Navigate to Frontend
```bash
cd frontend
```

### Install Dependencies
```bash
npm install
```

**Expected output:**
```
added 156 packages in 3.5s
```

### Configure Environment

Edit `frontend/.env`:
```
VITE_BACKEND_URL=http://localhost:3000
```

### Start Frontend Server
```bash
npm run dev
```

**Expected output:**
```
VITE v5.0.0 ready in 245 ms

➜  Local:   http://localhost:5173/
```

✅ **Frontend is ready!**

---

## 🌐 Step 4: Open in Browser

1. Click the link or go to: **http://localhost:5173**
2. You should see the login page

---

## 👤 Step 5: Create Your First Account

### Register

1. Click **"Create one"** to go to signup
2. Fill in:
   - Username: `testuser`
   - Email: `test@example.com`
   - Password: `password123`
   - Role: Select one
3. Click **Sign Up**
4. You should be logged in!

### Login

If you want to test login:
1. Logout first (click button in top right)
2. Click **Sign In**
3. Enter your credentials
4. Click **Sign In**

---

## 🎥 Step 6: Test Video Meeting

### Single User Test

1. On home page, select role
2. Click **"Create Meeting"**
3. You should see:
   - Your video stream
   - Connection status: "connected"
   - Media controls (🎤 📹 ☎️)
   - Chat section

### Two User Test

**Browser Tab A:**
1. Create meeting
2. Copy meeting code (shown in URL like `meeting/abc-123...`)

**Browser Tab B:**
1. Click "Join Meeting"
2. Paste meeting code
3. Click "Join"
4. Both tabs should show each other's video ✓

---

## 🧪 Testing Checklist

### Authentication
- [ ] Can register new account
- [ ] Can login with credentials
- [ ] Can logout
- [ ] Redirects to login when not authenticated
- [ ] Token stored in localStorage

### Meeting Creation
- [ ] Can create meeting
- [ ] Can join meeting with code
- [ ] Meeting code is generated
- [ ] Role selection works

### Video/Audio
- [ ] Microphone permission prompt appears
- [ ] Camera permission prompt appears
- [ ] Local video appears
- [ ] Can mute/unmute audio (🎤)
- [ ] Can toggle camera (📹)
- [ ] Other user's video appears when they join

### Chat
- [ ] Can type messages
- [ ] Messages appear for all users
- [ ] Shows username and timestamp
- [ ] Works while on video call

### Connection
- [ ] Status indicator shows "connected"
- [ ] Participants list updates in real-time
- [ ] Participants disappear when they leave
- [ ] No console errors (F12 to check)

---

## 📊 Check Database

### View MongoDB Data

```bash
# Connect to MongoDB
mongosh
# or
mongo

# Select database
use smart-meeting

# See collections
show collections

# View users
db.users.find().pretty()

# View meetings
db.meetings.find().pretty()

# View messages
db.messages.find().pretty()

# Exit
exit
```

---

## 🐛 Troubleshooting

### Backend Issues

**"Port 3000 already in use"**
```bash
# Kill process using port 3000
lsof -ti:3000 | xargs kill -9

# Then restart
npm run dev
```

**"MongoDB connection error"**
```
✓ Check MongoDB is running: mongod
✓ Check MONGODB_URI in .env
✓ If using Atlas, ensure IP whitelist includes your IP
```

**"Cannot find module 'express'"**
```bash
npm cache clean --force
npm install
```

### Frontend Issues

**"Port 5173 already in use"**
```bash
# Kill process using port 5173
lsof -ti:5173 | xargs kill -9

# Then restart
npm run dev
```

**"Blank white page"**
```
✓ Hard refresh: Ctrl+Shift+R (or Cmd+Shift+R on Mac)
✓ Clear cache: DevTools → Application → Clear storage
✓ Check browser console (F12) for errors
```

**"CORS error"**
```
✓ Ensure backend is running on port 3000
✓ Check VITE_BACKEND_URL in frontend/.env
✓ Check FRONTEND_URL in backend/.env
```

### Video/Camera Issues

**"No camera/microphone access"**
```
✓ Click "Allow" when browser asks
✓ Check browser permissions:
  - Chrome/Edge: Settings → Privacy → Camera
  - Firefox: about:preferences → Privacy → Permissions
✓ Restart browser
```

**"Cannot connect to peer"**
```
✓ Ensure both users in SAME meeting code
✓ Check backend is running
✓ Check network - both on same WiFi helps
✓ Try closing and rejoining
```

**"Audio echo"**
```
✓ Use headphones instead of speaker
✓ Reduce speaker volume
✓ Move microphone away from speaker
```

### Authentication Issues

**"Invalid token" error**
```
✓ Clear localStorage: DevTools → Application → Storage
✓ Login again
✓ Ensure backend JWT_SECRET matches
```

**"Cannot register - email already taken"**
```
✓ Use different email
✓ Or delete user from database:
  db.users.deleteOne({ email: "email@example.com" })
```

---

## 📈 Production Deployment

### Before Deploying

- [ ] Change JWT_SECRET to strong random string
- [ ] Use HTTPS (not HTTP)
- [ ] Set NODE_ENV=production
- [ ] Use MongoDB Atlas instead of local
- [ ] Enable rate limiting
- [ ] Set up error logging
- [ ] Configure CORS for your domain
- [ ] Test thoroughly

### Recommended Hosting

**Backend:**
- Heroku
- AWS EC2
- DigitalOcean
- Railway

**Frontend:**
- Vercel
- Netlify
- AWS S3 + CloudFront
- GitHub Pages

**Database:**
- MongoDB Atlas
- AWS DocumentDB
- Azure Cosmos DB

---

## 📚 Useful Commands

```bash
# Start both in parallel (from root)
npm run dev:all  # (if configured in root package.json)

# Or in separate terminals:
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev

# Clear all node_modules and reinstall
rm -rf node_modules package-lock.json && npm install

# View MongoDB logs
mongod --logpath ~/mongodb.log

# Stop MongoDB
brew services stop mongodb-community  # macOS

# View network traffic
# Chrome DevTools → Network tab → Filter XHR/Fetch
```

---

## 🔍 Developer Tips

### View Server Logs
- Backend: Terminal where you ran `npm run dev`
- Frontend: Browser console (F12)

### Debug WebRTC
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for "Connected to server"
4. Look for "Received remote stream"
5. Check for any red error messages

### Test API Endpoints
```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test",
    "email": "test@test.com",
    "password": "pass123"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@test.com",
    "password": "pass123"
  }'
```

---

## 📖 Documentation Files

Read these for more details:

- [README.md](../README.md) - Project overview
- [GETTING_STARTED.md](./GETTING_STARTED.md) - Quick start guide
- [ROADMAP.md](./ROADMAP.md) - Development phases
- [WEBRTC.md](./WEBRTC.md) - WebRTC implementation
- [DATABASE_AUTH.md](./DATABASE_AUTH.md) - Database & auth details

---

## ✅ Success Checklist

- [ ] MongoDB running
- [ ] Backend running (npm run dev)
- [ ] Frontend running (npm run dev)
- [ ] Can access http://localhost:5173
- [ ] Can register and login
- [ ] Can create and join meetings
- [ ] Can see video streams
- [ ] Can send messages
- [ ] No console errors

---

## 🎉 You're Ready!

Your Smart Meeting Platform is now running with:
- ✅ User authentication
- ✅ Database persistence
- ✅ Real-time WebRTC video/audio
- ✅ Chat messaging
- ✅ Protected routes

### Next Steps

1. **Invite others** - Share meeting codes
2. **Test thoroughly** - Try different scenarios
3. **Report issues** - Note any bugs
4. **Add features** - Implement speech-to-text, screen sharing, etc.
5. **Deploy** - Move to production

---

**Questions?** Check the documentation files or review the code comments!

**Last Updated:** April 27, 2026
**Version:** 1.0 (Complete Setup)
