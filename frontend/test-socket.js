import { io } from 'socket.io-client';
import axios from 'axios';

async function testChat() {
  try {
    // 1. Login
    const loginRes = await axios.post('http://localhost:3000/api/auth/login', {
      email: 'test1@example.com',
      password: 'password123'
    });
    const token = loginRes.data.token;
    const user = loginRes.data.user;

    // 2. Create Meeting
    const meetingRes = await axios.post('http://localhost:3000/api/meetings', {
      title: 'Chat Test Meeting',
      role: 'normal'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const meetingId = meetingRes.data.meeting.meetingId;
    console.log('Meeting created:', meetingId);

    // 3. Connect Socket
    const socket = io('http://localhost:3000', {
      auth: { token }
    });

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
      
      socket.emit('join-meeting', {
        meetingId,
        userId: user.id,
        role: 'normal',
        userName: user.username
      });
    });

    socket.on('receive-message', (data) => {
      console.log('Received message:', data);
    });

    socket.on('participant-joined', (data) => {
      console.log('Participant joined:', data);
      
      // 4. Send Message
      socket.emit('send-message', {
        meetingId,
        userName: user.username,
        message: 'Hello, world!'
      });
    });

    // Wait a bit then exit
    setTimeout(() => {
      socket.disconnect();
      process.exit(0);
    }, 2000);

  } catch (err) {
    console.error('Error:', err.response?.data || err.message);
    process.exit(1);
  }
}

testChat();
