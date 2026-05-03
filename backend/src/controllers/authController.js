import { registerUser, loginUser, getUserById, updateUserProfile, updateUserPreferences } from '../services/userService.js';

/**
 * Register endpoint
 */
export const register = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await registerUser(username, email, password, role);

    res.status(201).json({
      message: 'User registered successfully',
      ...result,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(400).json({ error: error.message });
  }
};

/**
 * Login endpoint
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const result = await loginUser(email, password);

    res.status(200).json({
      message: 'Login successful',
      ...result,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(401).json({ error: error.message });
  }
};

/**
 * Get current user profile
 */
export const getProfile = async (req, res) => {
  try {
    const user = await getUserById(req.userId);

    res.status(200).json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        displayName: user.displayName,
        avatar: user.avatar,
        bio: user.bio,
        preferences: user.preferences,
        meetingsHosted: user.meetingsHosted,
        meetingsAttended: user.meetingsAttended,
      },
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

/**
 * Update user profile
 */
export const updateProfile = async (req, res) => {
  try {
    const { displayName, bio, avatar } = req.body;

    const user = await updateUserProfile(req.userId, {
      displayName,
      bio,
      avatar,
    });

    res.status(200).json({
      message: 'Profile updated',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        bio: user.bio,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

/**
 * Get user preferences
 */
export const getPreferences = async (req, res) => {
  try {
    const preferences = await getUserById(req.userId);

    res.status(200).json({ preferences: preferences.preferences });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

/**
 * Update user preferences
 */
export const updatePreferences = async (req, res) => {
  try {
    const { audioEnabled, videoEnabled, notificationsEnabled } = req.body;

    const user = await updateUserProfile(req.userId, {
      preferences: {
        audioEnabled,
        videoEnabled,
        notificationsEnabled,
      },
    });

    res.status(200).json({
      message: 'Preferences updated',
      preferences: user.preferences,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
