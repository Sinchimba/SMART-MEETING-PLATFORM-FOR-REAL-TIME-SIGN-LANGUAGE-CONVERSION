import Meeting from '../models/Meeting.js';
import User from '../models/User.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Create a new meeting
 */
export const createMeeting = async (hostId, hostName, meetingData = {}) => {
  try {
    const meetingId = uuidv4();

    const meeting = await Meeting.create({
      meetingId,
      hostId,
      hostName,
      title: meetingData.title || 'Meeting',
      description: meetingData.description || '',
      status: 'scheduled',
      participants: JSON.stringify([
        {
          userId: hostId,
          username: hostName,
          role: meetingData.role || 'normal',
          joinedAt: new Date(),
        },
      ]),
    });

    return {
      meetingId: meeting.meetingId,
      id: meeting.id,
      title: meeting.title,
      hostName: meeting.hostName,
      status: meeting.status,
      inviteLink: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/meeting/${meetingId}`,
    };
  } catch (error) {
    throw new Error(`Create meeting failed: ${error.message}`);
  }
};

/**
 * Get meeting by ID
 */
export const getMeetingById = async (meetingId) => {
  try {
    const meeting = await Meeting.findOne({
      where: { meetingId },
      include: [{
        model: User,
        as: 'host',
        attributes: { exclude: ['password'] },
      }],
    });

    if (!meeting) {
      throw new Error('Meeting not found');
    }

    return meeting;
  } catch (error) {
    throw new Error(`Get meeting failed: ${error.message}`);
  }
};

/**
 * Get user's meetings
 */
export const getUserMeetings = async (userId, status = null) => {
  try {
    const { Op } = await import('sequelize');
    const whereClause = status ? { status } : {};

    const meetings = await Meeting.findAll({
      where: whereClause,
      include: [{
        model: User,
        as: 'host',
        attributes: { exclude: ['password'] },
      }],
      order: [['createdAt', 'DESC']],
    });

    // Filter meetings where user is host or participant
    return meetings.filter(meeting => {
      if (meeting.hostId === userId) return true;
      const participants = JSON.parse(meeting.participants || '[]');
      return participants.some(p => p.userId === userId);
    });
  } catch (error) {
    throw new Error(`Get meetings failed: ${error.message}`);
  }
};

/**
 * Add participant to meeting
 */
export const addParticipantToMeeting = async (
  meetingId,
  userId,
  username,
  role,
  socketId
) => {
  try {
    const meeting = await Meeting.findOne({ where: { meetingId } });

    if (!meeting) {
      throw new Error('Meeting not found');
    }

    // Parse participants array from JSON
    const participants = JSON.parse(meeting.participants || '[]');
    
    // Check if participant already exists
    const existingParticipant = participants.find(
      (p) => p.userId === userId
    );

    if (!existingParticipant) {
      participants.push({
        userId,
        username,
        role,
        socketId,
        joinedAt: new Date().toISOString(),
      });

      await meeting.update({
        participants: JSON.stringify(participants),
      });
    }

    return meeting;
  } catch (error) {
    throw new Error(`Add participant failed: ${error.message}`);
  }
};

/**
 * Remove participant from meeting
 */
export const removeParticipantFromMeeting = async (meetingId, userId) => {
  try {
    const meeting = await Meeting.findOne({ where: { meetingId } });

    if (!meeting) {
      throw new Error('Meeting not found');
    }

    // Parse and update participants
    const participants = JSON.parse(meeting.participants || '[]');
    const participantIndex = participants.findIndex(
      (p) => p.userId === userId
    );

    if (participantIndex > -1) {
      const joinedAtStr = participants[participantIndex].joinedAt;
      const joinedAt = new Date(joinedAtStr);
      participants[participantIndex].leftAt = new Date().toISOString();
      participants[participantIndex].duration = Math.floor(
        (new Date() - joinedAt) / 1000
      );
    }

    await meeting.update({
      participants: JSON.stringify(participants),
    });

    return meeting;
  } catch (error) {
    throw new Error(`Remove participant failed: ${error.message}`);
  }
};

/**
 * Start meeting
 */
export const startMeeting = async (meetingId) => {
  try {
    const meeting = await Meeting.findOne({ where: { meetingId } });

    if (!meeting) {
      throw new Error('Meeting not found');
    }

    await meeting.update({
      status: 'ongoing',
      startedAt: new Date(),
    });

    return meeting;
  } catch (error) {
    throw new Error(`Start meeting failed: ${error.message}`);
  }
};

/**
 * End meeting
 */
export const endMeeting = async (meetingId) => {
  try {
    const meeting = await Meeting.findOne({ where: { meetingId } });

    if (!meeting) {
      throw new Error('Meeting not found');
    }

    const endedAt = new Date();
    const startedAt = meeting.startedAt || new Date();
    const duration = Math.floor((endedAt - startedAt) / 1000);

    await meeting.update({
      status: 'completed',
      endedAt,
      duration,
    });

    return meeting;
  } catch (error) {
    throw new Error(`End meeting failed: ${error.message}`);
  }
};

/**
 * Update meeting settings
 */
export const updateMeetingSettings = async (meetingId, settings) => {
  try {
    const meeting = await Meeting.findOne({ where: { meetingId } });

    if (!meeting) {
      throw new Error('Meeting not found');
    }

    await meeting.update({
      settings: JSON.stringify(settings),
    });

    return meeting;
  } catch (error) {
    throw new Error(`Update settings failed: ${error.message}`);
  }
};

/**
 * Get meeting stats
 */
export const getMeetingStats = async (userId) => {
  try {
    const hostedMeetings = await Meeting.count({
      where: {
        hostId: userId,
        status: 'completed',
      },
    });

    const allMeetings = await Meeting.findAll({
      where: { status: 'completed' },
    });

    // Filter meetings where user is a participant
    const attendedMeetings = allMeetings.filter(meeting => {
      const participants = JSON.parse(meeting.participants || '[]');
      return participants.some(p => p.userId === userId);
    }).length;

    // Calculate total duration
    const userMeetings = allMeetings.filter(meeting => {
      if (meeting.hostId === userId) return true;
      const participants = JSON.parse(meeting.participants || '[]');
      return participants.some(p => p.userId === userId);
    });

    const totalDuration = userMeetings.reduce((sum, meeting) => {
      return sum + (meeting.duration || 0);
    }, 0);

    return {
      hostedMeetings,
      attendedMeetings,
      totalDuration,
    };
  } catch (error) {
    throw new Error(`Get stats failed: ${error.message}`);
  }
};
