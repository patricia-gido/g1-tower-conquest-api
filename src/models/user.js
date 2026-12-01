const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define(
  'User',
  {
    user_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
    },
    school_id: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    username: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    full_name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    role: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'PLAYER' },
    password_hash: { type: DataTypes.STRING(60), allowNull: true },
  },
  {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    defaultScope: { attributes: { exclude: ['password_hash'] } },
    scopes: { withPassword: { attributes: { include: ['password_hash'] } } },
  }
);