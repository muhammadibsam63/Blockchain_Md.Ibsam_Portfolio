import mongoose from 'mongoose'
import { jsonOptions } from './shared.js'

const educationSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    degree: { type: String, default: '' },
    institution: { type: String, default: '' },
    board: { type: String, default: '' },
    period: { type: String, default: '' },
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' },
    grade: { type: String, default: '' },
    summary: { type: String, default: '' },
    description: { type: String, default: '' },
    location: { type: String, default: '' },
    order: { type: Number, default: 100 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false, toJSON: jsonOptions },
)

export const Education = mongoose.models.Education || mongoose.model('Education', educationSchema)
export default Education
