import express from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  createMeetingHandler,
  getMeeting,
  getUserMeetingsHandler,
  startMeetingHandler,
  endMeetingHandler,
  getMeetingStatsHandler,
  updateSettingsHandler,
} from '../controllers/meetingController.js';

const router = express.Router();

// Protected routes
router.post('/', authenticate, createMeetingHandler);
router.get('/user-meetings', authenticate, getUserMeetingsHandler);
router.get('/stats', authenticate, getMeetingStatsHandler);

// Get specific meeting (can be public or protected)
router.get('/:meetingId', getMeeting);

// Protected meeting management
router.put('/:meetingId/start', authenticate, startMeetingHandler);
router.put('/:meetingId/end', authenticate, endMeetingHandler);
router.put('/:meetingId/settings', authenticate, updateSettingsHandler);

export default router;
