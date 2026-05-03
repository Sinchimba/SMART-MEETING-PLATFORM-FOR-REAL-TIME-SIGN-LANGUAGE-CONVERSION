import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';

const Meeting = sequelize.define('Meeting', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  meetingId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  hostId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
  },
  hostName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  title: {
    type: DataTypes.STRING,
    defaultValue: 'Meeting',
  },
  description: {
    type: DataTypes.TEXT,
    defaultValue: '',
  },
  participants: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  status: {
    type: DataTypes.ENUM('scheduled', 'ongoing', 'completed', 'cancelled'),
    defaultValue: 'scheduled',
  },
  scheduledFor: {
    type: DataTypes.DATE,
    defaultValue: null,
  },
  startedAt: {
    type: DataTypes.DATE,
    defaultValue: null,
  },
  endedAt: {
    type: DataTypes.DATE,
    defaultValue: null,
  },
  duration: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  maxParticipants: {
    type: DataTypes.INTEGER,
    defaultValue: 100,
  },
  recordingEnabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  recordingUrl: {
    type: DataTypes.STRING,
    defaultValue: null,
  },
  invitedUsers: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  requirePassword: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  password: {
    type: DataTypes.STRING,
    defaultValue: null,
  },
  allowChat: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  allowScreenShare: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  allowRecording: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  timestamps: true,
  tableName: 'meetings',
});

// Association with User
Meeting.belongsTo(User, { as: 'host', foreignKey: 'hostId' });

export default Meeting;
