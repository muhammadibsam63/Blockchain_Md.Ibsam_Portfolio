import mongoose from 'mongoose'
import { jsonOptions } from './shared.js'

const certificationSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    name: { type: String, default: '' },
    issuer: { type: String, default: '' },
    date: { type: String, default: '' },
    credentialId: { type: String, default: '' },
    url: { type: String, default: '' },
    summary: { type: String, default: '' },
    image: { type: String, default: '' },
    order: { type: Number, default: 100 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false, toJSON: jsonOptions },
)

export const Certification =
  mongoose.models.Certification || mongoose.model('Certification', certificationSchema)
export default Certification
