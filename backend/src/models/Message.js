import mongoose from 'mongoose'
import { jsonOptions } from './shared.js'

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    status: { type: String, enum: ['unread', 'read', 'archived'], default: 'unread' },
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    deliveredByEmail: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: jsonOptions },
)

messageSchema.index({ createdAt: -1 })

export const Message = mongoose.models.Message || mongoose.model('Message', messageSchema)
export default Message
