import mongoose from 'mongoose'
import { jsonOptions } from './shared.js'

const adminUserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email address'],
    },
    name: { type: String, default: 'Administrator', trim: true },

    // bcrypt hash, never the raw password. `select: false` keeps it out of queries.
    passwordHash: { type: String, required: true, select: false },

    role: { type: String, enum: ['owner', 'editor'], default: 'owner' },
    active: { type: Boolean, default: true },
    lastLoginAt: { type: Date, default: null },
    lastLoginIp: { type: String, default: '' },
    passwordChangedAt: { type: Date, default: Date.now },
    failedAttempts: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
    tokenVersion: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: jsonOptions },
)

adminUserSchema.methods.toPublic = function toPublic() {
  return {
    id: String(this._id),
    email: this.email,
    name: this.name,
    role: this.role,
    lastLoginAt: this.lastLoginAt,
    passwordChangedAt: this.passwordChangedAt,
  }
}

export const AdminUser = mongoose.models.AdminUser || mongoose.model('AdminUser', adminUserSchema)
export default AdminUser
