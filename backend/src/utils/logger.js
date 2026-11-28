/**
 * Minimal structured logger. Secrets, cookies and password fields are never
 * passed here: callers log entities and ids only.
 */
const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 }
const threshold = LEVELS[process.env.LOG_LEVEL] || LEVELS.info

function emit(level, message, context) {
  if (LEVELS[level] < threshold) return
  const line = {
    at: new Date().toISOString(),
    level,
    message,
    ...(context || {}),
  }
  const serialised = JSON.stringify(line)
  if (level === 'error') console.error(serialised)
  else if (level === 'warn') console.warn(serialised)
  else console.log(serialised)
}

export const logger = {
  debug: (message, context) => emit('debug', message, context),
  info: (message, context) => emit('info', message, context),
  warn: (message, context) => emit('warn', message, context),
  error: (message, context) => emit('error', message, context),
}

export default logger
