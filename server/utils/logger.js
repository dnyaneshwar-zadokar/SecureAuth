const winston = require('winston');
const config = require('../config/config');

const formats = [
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(
    (info) => `${info.timestamp} [${info.level.toUpperCase()}]: ${info.message}`
  )
];

if (config.env === 'development') {
  formats.push(winston.format.colorize({ all: true }));
}

const logger = winston.createLogger({
  level: config.env === 'development' ? 'debug' : 'info',
  format: winston.format.combine(...formats),
  transports: [
    new winston.transports.Console()
  ]
});

module.exports = logger;
