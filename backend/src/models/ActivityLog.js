import mongoose from 'mongoose'
import { jsonOptions } from './shared.js'

const activitySchema = new mongoose.Schema(
  {
    actor: { type: String, default: 'system' },
    action: { type: String, required: true },
    entity: { type: String, default: '' },
    entityId: { type: String, default: '' },
    summary: { type: String, default: '' },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
    ip: { type: String, default: '' },
  },
  { timestamps: true, toJSON: jsonOptions },
)

activitySchema.index({ createdAt: -1 })

export const ActivityLog = mongoose.models.ActivityLog || mongoose.model('ActivityLog', activitySchema)
export default ActivityLog
