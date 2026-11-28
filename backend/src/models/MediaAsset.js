import mongoose from 'mongoose'
import { jsonOptions } from './shared.js'

const mediaSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, default: '' },
    url: { type: String, required: true },
    provider: { type: String, enum: ['cloudinary', 'local', 'mongo'], default: 'local' },
    publicId: { type: String, default: '' },
    mime: { type: String, default: '' },
    bytes: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    alt: { type: String, default: '' },
    folder: { type: String, default: '' },
    kind: { type: String, default: 'image' },
    uploadedBy: { type: String, default: '' },
  },
  { timestamps: true, toJSON: jsonOptions },
)

mediaSchema.index({ createdAt: -1 })

export const MediaAsset = mongoose.models.MediaAsset || mongoose.model('MediaAsset', mediaSchema)
export default MediaAsset
