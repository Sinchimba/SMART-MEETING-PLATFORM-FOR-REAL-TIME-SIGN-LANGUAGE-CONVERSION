# Getting Started Guide - Smart Meeting Platform

## Project Overview

The Smart Meeting Platform enables real-time communication between normal speakers (audio) and deaf/mute users (sign language). This MVP includes:

- Meeting creation with unique invite links
- Real-time participant management
- Role-based interface (Normal User vs Sign Language User)
- Live chat functionality
- WebRTC-ready architecture for video/audio

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB (local or Atlas connection)
- A code editor (VS Code recommended)

## Project Structure

```
SMART-MEETING-PLATFORM/
├── frontend/                 # React + Vite application
│   ├── src/
│   │   ├── pages/           # HomePage, MeetingRoom
│   │   ├── components/      # Reusable components (empty)
│   │   ├── hooks/           # Custom React hooks (empty)
│   │   ├── stores/          # State management (empty)
│   │   ├── utils/           # Utility functions (empty)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── .env
│   └── package.json
│
├── backend/                  # Express + Socket.IO server
│   ├── src/
│   │   ├── routes/          # API endpoints (empty)
│   │   ├── models/          # MongoDB schemas (empty)
│   │   ├── controllers/     # Business logic (empty)
│   │   ├── middleware/      # Express middleware (empty)
│   │   ├── services/        # Reusable services (empty)
│   │   └── index.js         # Server entry point
│   ├── .env
│   ├── .env.example
│   └── package.json
│
├── docs/                     # Documentation
├── README.md                 # Project overview
├── SETUP.md                  # Setup instructions
├── GETTING_STARTED.md        # This file
└── .gitignore
```

## Installation Steps

### 1. Clone or Initialize Repository

```bash
cd "MY FINAL PROJECT/SMART-MEETING-PLATFORM-FOR-REAL-TIME-SIGN-LANGUAGE-CONVERSION"
git init
git add .
git commit -m "Initial project setup"
```

### 2. Backend Setup

```bash
cd backend
npm install
```

**Configuration:**
- Ensure MongoDB is running locally on `mongodb://localhost:27017` or update `.env`
- The `.env` file is already configured with default values

**Start the backend:**
```bash
npm run dev
```

Backend will run on `http://localhost:3000`

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

**Start the frontend:**
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

### 4. Test the Application

1. Open browser: `http://localhost:5173`
2. Enter your name
3. Select user role (Normal User or Sign Language User)
4. Click "Create Meeting" to generate a meeting link
5. Open another browser tab/window
6. Paste the meeting code to join the same meeting
7. Test the chat functionality

## Feature Walkthrough

### Home Page
- **User Input:** Enter your name
- **Role Selection:** Choose between "Normal User" (audio-focused) or "Sign Language User"
- **Actions:**
  - Create Meeting: Generates a unique meeting ID
  - Join Meeting: Enter an existing meeting code

### Meeting Room
- **Video Section:** Local video placeholder (ready for WebRTC integration)
- **Participants List:** Shows all users in the meeting with their roles
- **Chat:** Real-time messaging with all participants
- **Live Updates:** Participants are notified when users join/leave

## Current Capabilities

✅ Meeting creation and unique ID generation
✅ Role-based user management
✅ Real-time participant list updates
✅ Live chat messaging
✅ Socket.IO real-time communication
✅ Responsive UI design
✅ Environment configuration

## What's Coming Next

The MVP foundation is ready for these features:

1. **WebRTC Integration**
   - Video/audio streaming between participants
   - Peer-to-peer connections

2. **Speech Recognition**
   - Browser Web Speech API for transcription
   - Real-time captions for sign language users

3. **Sign Language Recognition**
   - ML model integration for sign recognition
   - Translation suggestions

4. **Database Integration**
   - User profiles
   - Meeting history
   - User preferences

5. **Authentication**
   - User registration/login
   - JWT token management

6. **Advanced Features**
   - Meeting recording
   - Screen sharing
   - Emoji reactions
   - Multiple language support

## Development Workflow

### Making Changes

1. **Frontend Changes:**
   ```bash
   # Edit files in frontend/src/
   # Changes auto-reload due to Vite HMR
   ```

2. **Backend Changes:**
   ```bash
   # Edit files in backend/src/
   # Automatically reloads via nodemon
   ```

### Adding New Features

1. **Create components in:** `frontend/src/components/`
2. **Create backend routes in:** `backend/src/routes/`
3. **Add models in:** `backend/src/models/`
4. **Add services in:** `backend/src/services/`

### Testing

```bash
# Backend test (when ready)
cd backend && npm test

# Frontend test (when ready)
cd frontend && npm test
```

## Troubleshooting

### Port Already in Use
```bash
# Kill process using port 3000 (backend)
lsof -ti:3000 | xargs kill -9

# Kill process using port 5173 (frontend)
lsof -ti:5173 | xargs kill -9
```

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod`
- Or update `.env` with MongoDB Atlas connection string

### Module Not Found
```bash
# Clear node_modules and reinstall
rm -rf node_modules
npm install
```

### CORS Issues
- Backend already has CORS configured
- Ensure `FRONTEND_URL` in backend `.env` matches your frontend URL

## File Organization Tips

- **Components:** Keep in `src/components/` for reusability
- **Pages:** Keep page layouts in `src/pages/`
- **Utilities:** Put helper functions in `src/utils/`
- **Styling:** Can be in separate `.css` files or use CSS-in-JS

## Next: Where to Start?

1. **First Priority:** Test the current setup to ensure everything runs
2. **Then:** Integrate WebRTC for video/audio (See WebRTC documentation)
3. **Next:** Add speech recognition using Web Speech API
4. **Later:** Implement database models and authentication

## Resources

- [React Documentation](https://react.dev)
- [Express.js Guide](https://expressjs.com)
- [Socket.IO Documentation](https://socket.io)
- [WebRTC Guide](https://webrtc.org)
- [Vite Configuration](https://vitejs.dev)

## Support

For issues or questions:
1. Check `SETUP.md` for detailed setup instructions
2. Review `README.md` for project overview
3. Check the console for error messages
4. Ensure all prerequisites are installed

---

**Last Updated:** April 27, 2026
**Project Version:** 0.1.0 (MVP Foundation)
