import {
  createMeeting,
  getMeetingById,
  getUserMeetings,
  addParticipantToMeeting,
  removeParticipantFromMeeting,
  startMeeting,
  endMeeting,
  updateMeetingSettings,
  getMeetingStats,
} from '../services/meetingService.js';

/**
 * Create meeting endpoint
 */
export const createMeetingHandler = async (req, res) => {
  try {
    const { title, description, role } = req.body;
    const userId = req.userId;

    if (!req.user?.username) {
      return res.status(400).json({ error: 'Username required' });
    }

    const meeting = await createMeeting(userId, req.user.username, {
      title,
      description,
      role,
    });

    res.status(201).json({
      message: 'Meeting created successfully',
      meeting,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

/**
 * Get meeting by ID
 */
export const getMeeting = async (req, res) => {
  try {
    const { meetingId } = req.params;
    const meeting = await getMeetingById(meetingId);

    res.status(200).json({ meeting });
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
};

/**
 * Get user's meetings
 */
export const getUserMeetingsHandler = async (req, res) => {
  try {
    const { status } = req.query;
    const meetings = await getUserMeetings(req.userId, status);

    res.status(200).json({ meetings });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

/**
 * Start meeting
 */
export const startMeetingHandler = async (req, res) => {
  try {
    const { meetingId } = req.params;
    const meeting = await startMeeting(meetingId);

    res.status(200).json({
      message: 'Meeting started',
      meeting,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

/**
 * End meeting
 */
export const endMeetingHandler = async (req, res) => {
  try {
    const { meetingId } = req.params;
    const meeting = await endMeeting(meetingId);

    res.status(200).json({
      message: 'Meeting ended',
      meeting,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

/**
 * Get meeting stats
 */
export const getMeetingStatsHandler = async (req, res) => {
  try {
    const stats = await getMeetingStats(req.userId);

    res.status(200).json({ stats });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

/**
 * Update meeting settings
 */
export const updateSettingsHandler = async (req, res) => {
  try {
    const { meetingId } = req.params;
    const { settings } = req.body;
    const meeting = await updateMeetingSettings(meetingId, settings);

    res.status(200).json({
      message: 'Settings updated',
      meeting,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
