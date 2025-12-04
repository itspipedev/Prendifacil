class LoggerService {
  constructor() {
    this.levels = {
      ERROR: 'ERROR',
      WARN: 'WARN',
      INFO: 'INFO',
      DEBUG: 'DEBUG',
    };
  }

  _log(level, message, meta = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      ...meta,
    };

    const color = {
      ERROR: '\x1b[31m', // Red
      WARN: '\x1b[33m',  // Yellow
      INFO: '\x1b[36m',  // Cyan
      DEBUG: '\x1b[90m', // Gray
    }[level] || '\x1b[0m';

    const reset = '\x1b[0m';
    console.log(`${color}[${timestamp}] [${level}]${reset} ${message}`, meta);
  }

  error(message, meta) {
    this._log(this.levels.ERROR, message, meta);
  }

  warn(message, meta) {
    this._log(this.levels.WARN, message, meta);
  }

  info(message, meta) {
    this._log(this.levels.INFO, message, meta);
  }

  debug(message, meta) {
    this._log(this.levels.DEBUG, message, meta);
  }
}

// Singleton instance
const loggerService = new LoggerService();

export default loggerService;
