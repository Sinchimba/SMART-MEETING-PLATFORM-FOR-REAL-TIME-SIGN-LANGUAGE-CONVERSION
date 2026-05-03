import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import sequelize from './config/database.js';
import User from './models/User.js';
import Meeting from './models/Meeting.js';
import Message from './models/Message.js';
import authRoutes from './routes/auth.js';
import meetingRoutes from './routes/meetings.js';
import { socketAuthenticate } from './middleware/auth.js';
import { addParticipantToMeeting, removeParticipantFromMeeting } from './services/meetingService.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*', // Allow all origins for easier dev with multiple ports (e.g. 5173, 5174)
    methods: ['GET', 'POST'],
    credentials: true,
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Store active meetings
const activeMeetings = new Map();
const participants = new Map();

// Initialize server and database
async function startServer() {
  try {
    console.log('Connecting to MySQL database...');
    // Sync database (creates tables if they don't exist)
    await sequelize.authenticate();
    console.log('✓ MySQL connected successfully');
    
    // Sync models with database
    await sequelize.sync({ alter: false });
    console.log('✓ Database models synced');
  } catch (err) {
    console.error('✗ Database connection failed:', err.message);
    console.error('\nMake sure MySQL is installed and running.');
    console.error('Update your .env file with correct database credentials:');
    console.error('  DB_HOST=localhost');
    console.error('  DB_PORT=3306');
    console.error('  DB_USER=root');
    console.error('  DB_PASSWORD=your_password');
    console.error('  DB_NAME=smart_meeting');
    process.exit(1);
  }

  // API Routes (only set up after DB connection)
  app.use('/api/auth', authRoutes);
  app.use('/api/meetings', meetingRoutes);

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running' });
  });

  // Socket.IO Events with Authentication
  io.use(socketAuthenticate).on('connection', (socket) => {
  console.log('User connected:', socket.id, 'User ID:', socket.userId);

  socket.on('join-meeting', async (data) => {
    const { meetingId, userId, role, userName } = data;
    
    // Validate meeting existence first
    try {
      await addParticipantToMeeting(meetingId, userId, userName, role, socket.id);
    } catch (err) {
      console.error('Error in join-meeting DB ops:', err.message);
      socket.emit('meeting-error', { message: 'Meeting not found or unable to join.' });
      return; // Stop execution if we can't join DB!
    }

    if (!activeMeetings.has(meetingId)) {
      activeMeetings.set(meetingId, {
        id: meetingId,
        participants: [],
        createdAt: new Date()
      });
    }

    socket.join(meetingId);
    participants.set(socket.id, { meetingId, userId, role, userName });

    const meeting = activeMeetings.get(meetingId);
    meeting.participants.push({
      socketId: socket.id,
      userId,
      role,
      userName
    });

    try {
      // Fetch existing messages and send to the joining user
      const history = await Message.findAll({ where: { meetingId }, order: [['createdAt', 'ASC']] });
      history.forEach(msg => {
        socket.emit('receive-message', {
          from: 'history',
          userName: msg.username,
          message: msg.message,
          timestamp: msg.createdAt
        });
      });
    } catch (err) {
      console.error('Error fetching message history:', err);
    }

    io.to(meetingId).emit('participant-joined', {
      socketId: socket.id,
      userId,
      role,
      userName
    });

    console.log(`${userName} joined meeting ${meetingId}`);
  });

  socket.on('send-signal', (data) => {
    io.to(data.meetingId).emit('receive-signal', {
      from: socket.id,
      signal: data.signal,
      to: data.to
    });
  });

  // WebRTC Signaling Events
  socket.on('offer', (data) => {
    io.to(data.to).emit('receive-offer', {
      from: socket.id,
      offer: data.offer
    });
  });

  socket.on('answer', (data) => {
    io.to(data.to).emit('receive-answer', {
      from: socket.id,
      answer: data.answer
    });
  });

  socket.on('ice-candidate', (data) => {
    io.to(data.to).emit('receive-ice-candidate', {
      from: socket.id,
      candidate: data.candidate
    });
  });

  socket.on('send-message', async (data) => {
    try {
      const msg = await Message.create({
        meetingId: data.meetingId,
        userId: socket.userId,
        username: data.userName,
        userRole: participants.get(socket.id)?.role || 'normal',
        message: data.message,
        type: 'text'
      });
      
      io.to(data.meetingId).emit('receive-message', {
        from: socket.id,
        userName: data.userName,
        message: data.message,
        timestamp: msg.createdAt
      });
    } catch (err) {
      console.error('Error saving message:', err);
    }
  });

  socket.on('sign-detected', (data) => {
    io.to(data.meetingId).emit('receive-sign', {
      from: socket.id,
      userName: data.userName,
      sign: data.sign,
      timestamp: new Date()
    });
  });

  socket.on('speech-transcribed', (data) => {
    io.to(data.meetingId).emit('receive-transcript', {
      from: socket.id,
      userName: data.userName,
      transcript: data.transcript,
      isFinal: data.isFinal,
      timestamp: new Date()
    });
  });

  socket.on('disconnect', async () => {
    const participant = participants.get(socket.id);
    if (participant) {
      const meeting = activeMeetings.get(participant.meetingId);
      if (meeting) {
        meeting.participants = meeting.participants.filter(p => p.socketId !== socket.id);
        io.to(participant.meetingId).emit('participant-left', { socketId: socket.id });
      }
      
      try {
        await removeParticipantFromMeeting(participant.meetingId, participant.userId);
      } catch (err) {
        console.error('Error removing participant from DB:', err);
      }

      participants.delete(socket.id);
      console.log(`${participant.userName} left meeting ${participant.meetingId}`);
    }
    console.log('User disconnected:', socket.id);
  });
  });

  // Start listening only after DB connection is established
  const PORT = process.env.PORT || 3000;
  httpServer.listen(PORT, () => {
    console.log(`\n✓ Server running on http://localhost:${PORT}`);
    console.log(`✓ Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
  });
}

// Start the server
startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
