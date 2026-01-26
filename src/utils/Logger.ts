/**
 * Logger centralizado para el cliente
 * Niveles: debug < info < warn < error < none
 *
 * Configuración via VITE_LOG_LEVEL en .env:
 * - development: 'debug' (muestra todo)
 * - production: 'warn' (solo warn y error)
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'none';

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  none: 4,
};

class Logger {
  private level: LogLevel;
  private prefix: string;

  constructor(prefix: string = '') {
    this.prefix = prefix;

    // Determinar nivel según entorno
    const envLevel = (import.meta.env?.VITE_LOG_LEVEL as LogLevel) ||
                     (import.meta.env?.DEV ? 'debug' : 'warn');
    this.level = this.isValidLevel(envLevel) ? envLevel : 'warn';
  }

  private isValidLevel(level: string): level is LogLevel {
    return level in LOG_LEVELS;
  }

  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] >= LOG_LEVELS[this.level];
  }

  private formatMessage(level: string, message: string): string {
    const timestamp = new Date().toISOString().split('T')[1].slice(0, 8);
    const prefix = this.prefix ? `[${this.prefix}]` : '';
    return `${timestamp} ${prefix} ${message}`;
  }

  setLevel(level: LogLevel): void {
    if (this.isValidLevel(level)) {
      this.level = level;
    }
  }

  debug(message: string, ...args: unknown[]): void {
    if (this.shouldLog('debug')) {
      console.log(this.formatMessage('DEBUG', message), ...args);
    }
  }

  info(message: string, ...args: unknown[]): void {
    if (this.shouldLog('info')) {
      console.log(this.formatMessage('INFO', message), ...args);
    }
  }

  warn(message: string, ...args: unknown[]): void {
    if (this.shouldLog('warn')) {
      console.warn(this.formatMessage('WARN', message), ...args);
    }
  }

  error(message: string, ...args: unknown[]): void {
    if (this.shouldLog('error')) {
      console.error(this.formatMessage('ERROR', message), ...args);
    }
  }

  /**
   * Crear un logger con prefijo específico
   */
  child(prefix: string): Logger {
    const childLogger = new Logger(this.prefix ? `${this.prefix}:${prefix}` : prefix);
    childLogger.level = this.level;
    return childLogger;
  }
}

// Logger principal
export const logger = new Logger();

// Loggers específicos por módulo
export const audioLogger = logger.child('Audio');
export const networkLogger = logger.child('Network');
export const gameLogger = logger.child('Game');
export const uiLogger = logger.child('UI');
export const authLogger = logger.child('Auth');

export default logger;
