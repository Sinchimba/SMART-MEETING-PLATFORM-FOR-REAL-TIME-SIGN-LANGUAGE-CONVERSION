import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_here';

/**
 * Verify JWT token and attach user to request
 */
export const authenticate = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

/**
 * Generate JWT token
 */
export const generateToken = (userId, username, email, role) => {
  return jwt.sign(
    {
      userId,
      username,
      email,
      role,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

/**
 * Socket.IO middleware for WebSocket authentication
 */
export const socketAuthenticate = (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('No token provided'));
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    socket.userId = decoded.userId;
    socket.user = decoded;
    next();
  } catch (error) {
    return next(new Error('Invalid token'));
  }
};

export default { authenticate, generateToken, socketAuthenticate };
