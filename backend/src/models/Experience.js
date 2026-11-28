import mongoose from 'mongoose'
import { jsonOptions } from './shared.js'

const experienceSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    role: { type: String, default: '' },
    position: { type: String, default: '' },
    organisation: { type: String, default: '' },
    company: { type: String, default: '' },
    period: { type: String, default: '' },
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' },
    summary: { type: String, default: '' },
    description: { type: String, default: '' },
    highlights: { type: [String], default: [] },
    skills: { type: [String], default: [] },
    url: { type: String, default: '' },
    order: { type: Number, default: 100 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false, toJSON: jsonOptions },
)

export const Experience = mongoose.models.Experience || mongoose.model('Experience', experienceSchema)
export default Experience
