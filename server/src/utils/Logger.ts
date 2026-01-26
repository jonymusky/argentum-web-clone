/**
 * Logger centralizado para el servidor
 * Niveles: debug < info < warn < error < none
 *
 * Configuración via LOG_LEVEL en .env:
 * - development: 'debug' (muestra todo)
 * - production: 'info' (info, warn, error)
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'none';

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  none: 4,
};

// Colores ANSI para terminal
const COLORS = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
};

class Logger {
  private level: LogLevel;
  private prefix: string;
  private useColors: boolean;

  constructor(prefix: string = '') {
    this.prefix = prefix;
    this.useColors = process.stdout.isTTY ?? false;

    // Determinar nivel según entorno
    const envLevel = process.env.LOG_LEVEL as LogLevel ||
                     (process.env.NODE_ENV === 'production' ? 'info' : 'debug');
    this.level = this.isValidLevel(envLevel) ? envLevel : 'info';
  }

  private isValidLevel(level: string): level is LogLevel {
    return level in LOG_LEVELS;
  }

  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] >= LOG_LEVELS[this.level];
  }

  private color(color: keyof typeof COLORS, text: string): string {
    if (!this.useColors) return text;
    return `${COLORS[color]}${text}${COLORS.reset}`;
  }

  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString().split('T')[1].slice(0, 12);
    const prefix = this.prefix ? `[${this.prefix}]` : '';

    let levelStr: string;
    switch (level) {
      case 'debug':
        levelStr = this.color('gray', 'DEBUG');
        break;
      case 'info':
        levelStr = this.color('blue', 'INFO');
        break;
      case 'warn':
        levelStr = this.color('yellow', 'WARN');
        break;
      case 'error':
        levelStr = this.color('red', 'ERROR');
        break;
      default:
        levelStr = level.toUpperCase();
    }

    return `${this.color('dim', timestamp)} ${levelStr} ${this.color('cyan', prefix)} ${message}`;
  }

  setLevel(level: LogLevel): void {
    if (this.isValidLevel(level)) {
      this.level = level;
    }
  }

  getLevel(): LogLevel {
    return this.level;
  }

  debug(message: string, ...args: unknown[]): void {
    if (this.shouldLog('debug')) {
      console.log(this.formatMessage('debug', message), ...args);
    }
  }

  info(message: string, ...args: unknown[]): void {
    if (this.shouldLog('info')) {
      console.log(this.formatMessage('info', message), ...args);
    }
  }

  warn(message: string, ...args: unknown[]): void {
    if (this.shouldLog('warn')) {
      console.warn(this.formatMessage('warn', message), ...args);
    }
  }

  error(message: string, ...args: unknown[]): void {
    if (this.shouldLog('error')) {
      console.error(this.formatMessage('error', message), ...args);
    }
  }

  /**
   * Crear un logger con prefijo específico
   */
  child(prefix: string): Logger {
    const childLogger = new Logger(this.prefix ? `${this.prefix}:${prefix}` : prefix);
    childLogger.level = this.level;
    childLogger.useColors = this.useColors;
    return childLogger;
  }
}

// Logger principal
export const logger = new Logger();

// Loggers específicos por módulo
export const serverLogger = logger.child('Server');
export const authLogger = logger.child('Auth');
export const characterLogger = logger.child('Character');
export const gameLogger = logger.child('Game');
export const pvpLogger = logger.child('PvP');
export const chatLogger = logger.child('Chat');

export default logger;
