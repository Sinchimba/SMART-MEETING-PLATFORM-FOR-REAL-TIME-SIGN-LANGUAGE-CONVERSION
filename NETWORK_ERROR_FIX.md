# Network Error Troubleshooting Guide

## What Causes "Network Error"?

The "Network Error: Cannot reach backend" message means the frontend (running on port 5173) cannot connect to the backend (running on port 3000).

## Steps to Fix

### 1. **Check if Backend is Running**

In a terminal, verify the backend is running:

```bash
# From project root
npm run dev:backend
```

You should see output like:
```
✓ MongoDB connected successfully
✓ Server running on http://localhost:3000
```

### 2. **Check MongoDB Connection**

Make sure MongoDB is running:

```bash
# Check if MongoDB is running
mongod --version

# If not running, start it
mongod

# Or use Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 3. **Verify Backend URL**

Frontend looks for backend at `http://localhost:3000`. This is set in:
- `frontend/.env` → `VITE_BACKEND_URL=http://localhost:3000`

If you need to change it (e.g., different host/port), update the `.env` file.

### 4. **Check CORS Configuration**

Backend is configured to accept requests from `http://localhost:5173`. If frontend is running on a different URL, CORS will block it.

In `backend/src/index.js`:
```javascript
cors: {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  methods: ['GET', 'POST'],
  credentials: true,
}
```

### 5. **Run Both Services**

From project root, start both simultaneously:

```bash
npm run dev
```

This starts:
- Backend on `http://localhost:3000`
- Frontend on `http://localhost:5173`

### 6. **Check Browser Console**

Open browser DevTools (F12) → Console tab:
- Look for error messages
- Check Network tab to see if requests are being sent
- If requests show "failed" with no response, backend isn't running

### 7. **Verify Port Availability**

Check if ports are already in use:

```bash
# Linux/Mac
lsof -i :3000  # Backend port
lsof -i :5173  # Frontend port

# Windows
netstat -ano | findstr :3000
netstat -ano | findstr :5173
```

## Common Issues

| Issue | Solution |
|-------|----------|
| Backend not running | Run `npm run dev:backend` |
| MongoDB not running | Start MongoDB with `mongod` or Docker |
| Wrong backend URL | Check `frontend/.env` → `VITE_BACKEND_URL` |
| Port already in use | Kill process or change port |
| CORS error | Ensure frontend URL matches `FRONTEND_URL` env var |

## Full Start Process

```bash
# Terminal 1: Start MongoDB
mongod

# Terminal 2: Start Backend
cd backend
npm run dev

# Terminal 3: Start Frontend
cd frontend
npm run dev
```

Or use the root script:
```bash
npm run dev  # Starts both backend and frontend
```

## Still Not Working?

1. Check terminal output for error messages
2. Look at browser console (F12)
3. Check backend logs for MongoDB connection errors
4. Verify `.env` files are correct
5. Try restarting all services
