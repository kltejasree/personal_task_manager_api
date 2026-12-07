import winston from 'winston';

const logger = winston.createLogger({
    level: 'debug',

    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
    ),

    transports: [
        // Display logs in terminal
        new winston.transports.Console(),

        // Store error logs
        new winston.transports.File({
            filename: 'logs/error.log',
            level: 'error'
        }),

        // Store all logs
        new winston.transports.File({
            filename: 'logs/combined.log'
        })
    ]
});

export default logger;