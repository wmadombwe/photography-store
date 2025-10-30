const { createLogger, transports, format } = require('winston');

const logger = createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: format.combine(format.timestamp(), format.json()),
  transports: [ new transports.Console() ],
  exceptionHandlers: [ new transports.Console() ],
  rejectionHandlers: [ new transports.Console() ]
});

module.exports = logger;