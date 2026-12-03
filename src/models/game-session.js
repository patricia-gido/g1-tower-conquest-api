module.exports = (sequelize, DataTypes) => {
  const GameSession = sequelize.define('GameSession', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    join_pin: { type: DataTypes.STRING, allowNull: false },
    question_set_id: { type: DataTypes.INTEGER, allowNull: true },
    started_at: { type: DataTypes.DATE, allowNull: false },
    ended_at: { type: DataTypes.DATE, allowNull: true },
  }, {
    tableName: 'game_sessions',
    underscored: true,
    timestamps: true,
  });
  return GameSession;
};