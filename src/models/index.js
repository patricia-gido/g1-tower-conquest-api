const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database')[env.nodeEnv];
const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig
);

// Load your models here
const User = require('./user')(sequelize, DataTypes);
const QuestionSet = require('./question-set')(sequelize, DataTypes);
const Question = require('./question')(sequelize, DataTypes);
const Choice = require('./choice')(sequelize, DataTypes);
const GameSession = require('./game-session')(sequelize, DataTypes);

const db = { sequelize, Sequelize, User, QuestionSet, Question, Choice, GameSession };

// Run associations if defined
if (QuestionSet.associate) {
  QuestionSet.associate(db);
}
if (User.associate) {
  User.associate(db);
}
if (Question.associate) {
  Question.associate(db);
}
if (Choice.associate) {
  Choice.associate(db);
}
if (GameSession.associate) {
  GameSession.associate(db);
}

module.exports = db;