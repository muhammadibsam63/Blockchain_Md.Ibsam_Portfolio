import mongoose from 'mongoose'

/**
 * Server-side session. The browser receives a random token in an HttpOnly
 * cookie; only its HMAC is stored here, so a database leak cannot be replayed.
 * `expiresAt` has a TTL index so MongoDB removes dead sessions automatically.
 */
const sessionSchema = new mongoose.Schema(
  {
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    csrfHash: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    lastSeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

export const Session = mongoose.models.Session || mongoose.model('Session', sessionSchema)
export default Session
