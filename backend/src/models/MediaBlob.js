import mongoose from 'mongoose'
import { jsonOptions } from './shared.js'

/**
 * Binary payload for media stored in the database. Serverless hosts have a
 * read-only filesystem, so when Cloudinary is not configured the bytes live
 * here and are streamed back by GET /api/media/:assetId.
 */
const blobSchema = new mongoose.Schema(
  {
    assetId: { type: String, required: true, unique: true, index: true },
    mime: { type: String, default: 'application/octet-stream' },
    bytes: { type: Number, default: 0 },
    data: { type: Buffer, required: true },
  },
  { timestamps: true, toJSON: jsonOptions },
)

export const MediaBlob = mongoose.models.MediaBlob || mongoose.model('MediaBlob', blobSchema)
export default MediaBlob
