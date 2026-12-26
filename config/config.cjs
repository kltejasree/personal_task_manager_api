require('dotenv').config();

const databaseConfig = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  dialect: 'mysql',
  dialectOptions: {
    allowPublicKeyRetrieval: true,
  },
};

module.exports = {
  development: {
    ...databaseConfig,
    database: 'personal_task_manager',
  },

  test: {
    ...databaseConfig,
    database: 'personal_task_manager_test',
  },
};