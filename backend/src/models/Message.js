import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';

const Message = sequelize.define('Message', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  meetingId: {
    type: DataTypes.STRING,
    allowNull: false,
    index: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    references: {
      model: User,
      key: 'id',
    },
    allowNull: true,
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  userRole: {
    type: DataTypes.ENUM('normal', 'sign'),
    allowNull: true,
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      len: [1, 5000],
    },
  },
  type: {
    type: DataTypes.ENUM('text', 'system', 'translation'),
    defaultValue: 'text',
  },
  translation: {
    type: DataTypes.JSON,
    defaultValue: null,
  },
  reactions: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  isEdited: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  editedAt: {
    type: DataTypes.DATE,
    defaultValue: null,
  },
  deletedAt: {
    type: DataTypes.DATE,
    defaultValue: null,
  },
  isDeleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    index: true,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  timestamps: true,
  tableName: 'messages',
  indexes: [
    {
      fields: ['meetingId', 'createdAt'],
    },
  ],
});

// Association with User
Message.belongsTo(User, { foreignKey: 'userId' });

export default Message;
