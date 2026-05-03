import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';

/**
 * Register a new user
 */
export const registerUser = async (username, email, password, role = 'normal') => {
  try {
    // Check if user already exists
    const existingUser = await User.findOne({
      where: {
        email,
      },
    });

    if (existingUser) {
      throw new Error('User already exists');
    }

    // Check if username is taken
    const existingUsername = await User.findOne({
      where: {
        username,
      },
    });

    if (existingUsername) {
      throw new Error('Username already taken');
    }

    // Create new user
    const user = await User.create({
      username,
      email: email.toLowerCase(),
      password,
      role,
      displayName: username,
    });

    // Generate token
    const token = generateToken(user.id, user.username, user.email, user.role);

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      token,
    };
  } catch (error) {
    throw new Error(`Registration failed: ${error.message}`);
  }
};

/**
 * Login user
 */
export const loginUser = async (email, password) => {
  try {
    // Find user by email
    const user = await User.findOne({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Compare passwords
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      throw new Error('Invalid password');
    }

    // Generate token
    const token = generateToken(user.id, user.username, user.email, user.role);

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        displayName: user.displayName,
        avatar: user.avatar,
      },
      token,
    };
  } catch (error) {
    throw new Error(`Login failed: ${error.message}`);
  }
};

/**
 * Get user by ID
 */
export const getUserById = async (userId) => {
  try {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  } catch (error) {
    throw new Error(`Get user failed: ${error.message}`);
  }
};

/**
 * Update user profile
 */
export const updateUserProfile = async (userId, updateData) => {
  try {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new Error('User not found');
    }

    await user.update(updateData);

    return user;
  } catch (error) {
    throw new Error(`Update failed: ${error.message}`);
  }
};

/**
 * Get user preferences
 */
export const getUserPreferences = async (userId) => {
  try {
    const user = await User.findByPk(userId, {
      attributes: ['audioEnabled', 'videoEnabled', 'notificationsEnabled'],
    });

    if (!user) {
      throw new Error('User not found');
    }

    return {
      audioEnabled: user.audioEnabled,
      videoEnabled: user.videoEnabled,
      notificationsEnabled: user.notificationsEnabled,
    };
  } catch (error) {
    throw new Error(`Get preferences failed: ${error.message}`);
  }
};

/**
 * Update user preferences
 */
export const updateUserPreferences = async (userId, preferences) => {
  try {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new Error('User not found');
    }

    await user.update({
      audioEnabled: preferences.audioEnabled,
      videoEnabled: preferences.videoEnabled,
      notificationsEnabled: preferences.notificationsEnabled,
    });

    return {
      audioEnabled: user.audioEnabled,
      videoEnabled: user.videoEnabled,
      notificationsEnabled: user.notificationsEnabled,
    };
  } catch (error) {
    throw new Error(`Update preferences failed: ${error.message}`);
  }
};

/**
 * Search users by username
 */
export const searchUsers = async (query, limit = 10) => {
  try {
    const { Op } = await import('sequelize');
    const users = await User.findAll({
      where: {
        [Op.or]: [
          { username: { [Op.like]: `%${query}%` } },
          { displayName: { [Op.like]: `%${query}%` } },
        ],
      },
      attributes: { exclude: ['password'] },
      limit,
    });

    return users;
  } catch (error) {
    throw new Error(`Search failed: ${error.message}`);
  }
};
