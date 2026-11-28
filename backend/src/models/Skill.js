import mongoose from 'mongoose'
import { jsonOptions } from './shared.js'

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, default: 'Tools', trim: true },
    note: { type: String, default: '' },
    detail: { type: String, default: '' },
    level: { type: String, default: '' },
    order: { type: Number, default: 100 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false, toJSON: jsonOptions },
)

export const Skill = mongoose.models.Skill || mongoose.model('Skill', skillSchema)
export default Skill
