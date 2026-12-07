require('dotenv').config();
const config = require('./index.js')

module.exports = {
    development: {
        username: config.database.username,
        password: config.database.password,
        database: config.database.database,
        host: config.database.host,
        port: config.database.port,
        dialect: 'mysql'
    }
};