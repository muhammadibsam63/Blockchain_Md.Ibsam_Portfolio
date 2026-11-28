import mongoose from 'mongoose'
import config from './env.js'

let lastError = null

/**
 * Connects to MongoDB. Never throws for the caller: the API boots either way and
 * reports the real state on /api/health and on every data route.
 */
export async function connectDatabase(uri = config.mongoUri) {
  if (!uri) {
    lastError = 'MONGODB_URI is not set'
    console.warn('[db] No MONGODB_URI configured — data routes will return 503.')
    return { connected: false, error: lastError }
  }

  mongoose.set('strictQuery', true)
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 10,
    })
    lastError = null
    console.log(`[db] connected to ${mongoose.connection.name}`)
    return { connected: true }
  } catch (error) {
    lastError = error.message
    console.error('[db] connection failed:', error.message)
    return { connected: false, error: lastError }
  }
}

export function databaseState() {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting']
  return {
    connected: mongoose.connection.readyState === 1,
    state: states[mongoose.connection.readyState] || 'unknown',
    name: mongoose.connection.name || null,
    error: lastError,
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect()
}

export default connectDatabase
