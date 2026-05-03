# WebRTC Implementation - Quick Test Guide

## ✨ What's New

Your Smart Meeting Platform now has **full real-time video/audio communication** enabled! Here's what was added:

### Core Files Added/Modified

**Frontend:**
- `frontend/src/utils/WebRTCService.js` - WebRTC peer connection management
- `frontend/src/pages/MeetingRoom.jsx` - Completely rewritten with video grid layout
- `frontend/src/pages/MeetingRoom.css` - New modern dark UI with responsive design

**Backend:**
- `backend/src/index.js` - Added WebRTC signaling events (offer/answer/ICE)

**Documentation:**
- `docs/WEBRTC.md` - Comprehensive WebRTC guide

## 🚀 Quick Start

### Terminal 1 - Start Backend
```bash
cd backend
npm install
npm run dev
```
Runs on: `http://localhost:3000`

### Terminal 2 - Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on: `http://localhost:5173`

## 🧪 Testing Steps

### Test 1: Single User Setup
1. Open `http://localhost:5173` in **Tab A**
2. Enter name (e.g., "User A")
3. Select role (Normal User or Sign Language User)
4. Click "Create Meeting"
5. Copy the meeting code shown
6. You should see:
   - Local video/audio stream
   - Connection status: "ready" or "connected"
   - Media controls (🎤, 📹, ☎️)

### Test 2: Two-User Video Call
1. Open `http://localhost:5173` in **Tab A**
2. Enter name "User A" → Create Meeting → Copy code
3. Open `http://localhost:5173` in **Tab B** (or new browser)
4. Enter name "User B" → Select role → Enter meeting code → Join
5. Both users should see:
   - Own video with blue border (local)
   - Other user's video (remote)
   - Participants list showing 2 users
   - Connection status: "connected"

### Test 3: Media Controls
In either tab:
- **Click 🎤** - Should mute/unmute your audio
- **Click 📹** - Should turn camera on/off
- **Click ☎️ Leave** - Should disconnect and go back to home

### Test 4: Chat
1. Type a message in chat input
2. Press Enter or click Send
3. Message should appear in both users' chats
4. Should show timestamp and username

### Test 5: Multiple Users (3+)
1. Repeat Test 2 but open a 3rd browser/tab
2. All three should see each other's videos in a grid
3. All participants should be listed

## 🎯 Expected Behavior

### On Connection
- [ ] Browser requests camera/microphone permission (grant it)
- [ ] Local video appears with your name
- [ ] Connection status changes: connecting → ready/connected
- [ ] Other participants' videos appear as they join
- [ ] Participants list updates in real-time

### Video Display
- [ ] Local video has blue border
- [ ] Remote videos have gray border
- [ ] Videos arranged in responsive grid (1, 2, 4, 6 per row based on count)
- [ ] Videos fill available space
- [ ] No lag or stuttering (depends on network)

### Media Controls
- [ ] 🎤 button: green when audio ON, red when OFF
- [ ] 📹 button: green when video ON, red when OFF
- [ ] Muting doesn't affect video
- [ ] Camera off shows "📵" indicator on your video
- [ ] Other users see/hear changes immediately

### Chat
- [ ] Messages appear instantly
- [ ] Shows username, message, and timestamp
- [ ] Works while video is streaming

## ⚠️ Troubleshooting

### No Video/Audio
**Problem:** Camera/microphone not showing
```
✓ Grant browser permissions (you'll see a prompt)
✓ Check system settings allow camera/microphone access
✓ Try Chrome or Firefox (best WebRTC support)
✓ Check browser console (F12) for errors
```

### Connection Status Stuck on "connecting"
**Problem:** Peers can't connect
```
✓ Ensure both users are in SAME meeting
✓ Check backend is running (terminal should show logs)
✓ Both users on http://localhost:5173
✓ Check firewall isn't blocking WebRTC
```

### Can See Own Video but Not Others
**Problem:** Peer connection failed
```
✓ Check browser console (F12) for WebRTC errors
✓ Try refreshing the page
✓ Ensure backend is accessible
✓ Check meeting code is correct
```

### High Latency/Lag
**Problem:** Network issues
```
✓ Use wired internet (WiFi can be slower)
✓ Close bandwidth-heavy apps
✓ Try on same network first
✓ Video auto-adjusts bitrate
```

### Audio Echo
**Problem:** Hearing yourself through mic
```
✓ Use headphones instead of speaker
✓ Reduce speaker volume
✓ Check microphone placement
✓ Move away from speaker
```

## 🔍 Developer Testing

### Check Console Logs
Open DevTools (F12) → Console tab to see:
- Connection status changes
- Peer connection events
- Media stream creation
- ICE candidates
- Signaling events

### Network Monitoring
DevTools → Network tab:
- Watch Socket.IO signaling messages
- Should see offer/answer/ice-candidate events
- No 404 errors

### Performance
DevTools → Performance tab:
- Video rendering should be smooth (60 FPS)
- CPU usage reasonable (depends on video quality)
- No memory leaks

## 📊 What's Happening Behind the Scenes

1. **Signaling** (via Socket.IO)
   ```
   User A → Server → User B
   (SDP offer, answer, ICE candidates)
   ```

2. **Peer-to-Peer Media** (direct connection)
   ```
   User A ←→ User B
   (Audio/Video streams - not through server)
   ```

3. **ICE Gathering** (finding optimal path)
   - Uses Google STUN servers
   - Handles NAT/firewall traversal
   - Automatic, you won't see it

## 🎛️ Customization

### Adjust Video Quality

Edit `frontend/src/utils/WebRTCService.js`:

```javascript
mediaConstraints = {
  audio: {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
  },
  video: {
    width: { ideal: 1280 },   // Change here (1920, 1280, 640)
    height: { ideal: 720 },   // Change here (1080, 720, 480)
    frameRate: { ideal: 30 }, // Change here (15, 24, 30, 60)
  }
}
```

### Adjust Audio Settings

Same file:
```javascript
audio: {
  echoCancellation: true,     // Toggle echo reduction
  noiseSuppression: true,     // Toggle noise reduction
  autoGainControl: true,      // Toggle auto volume
}
```

## 📚 More Info

See [docs/WEBRTC.md](../../docs/WEBRTC.md) for:
- Complete architecture overview
- API documentation
- Configuration options
- Production deployment guide
- Advanced features

## ✅ Checklist Before Production

- [ ] Test with 50+ concurrent users
- [ ] Test on mobile networks
- [ ] Add TURN servers (relay servers)
- [ ] Monitor bandwidth usage
- [ ] Set up error tracking
- [ ] Add authentication
- [ ] Test screen sharing
- [ ] Optimize for different screen sizes
- [ ] Test audio levels across devices
- [ ] Document any custom configurations

## 🎉 Success!

If you can:
1. See your own video
2. Join from another browser/tab
3. See the other person's video
4. Mute/camera works
5. Chat works

**Then WebRTC integration is working perfectly!** 🎊

---

**Next Steps:**
1. Implement database for persistent user data
2. Add speech-to-text for captions
3. Add sign language recognition
4. Deploy to production

**Questions?** Check `docs/WEBRTC.md` for detailed documentation.
