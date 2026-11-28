import mongoose from 'mongoose'
import { jsonOptions } from './shared.js'

/**
 * Projects are CMS-managed. `strict: false` lets fields created by the admin
 * forms (accent, mediaNote, thumbnailAlt …) round-trip without a migration.
 */
const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'A title is required'], trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    subtitle: { type: String, default: '', trim: true },
    category: { type: String, default: 'Other', trim: true },
    status: { type: String, default: 'Reference', trim: true },
    summary: { type: String, required: [true, 'A summary is required'], trim: true, maxlength: 2000 },
    overview: { type: String, default: '', trim: true, maxlength: 20000 },
    liveUrl: { type: String, default: '', trim: true },
    githubUrl: { type: String, default: '', trim: true },
    date: { type: String, default: '' },
    year: { type: String, default: '' },
    ownership: { type: String, default: '' },
    technologies: { type: [String], default: [] },
    features: { type: [String], default: [] },
    architecture: { type: String, default: '' },
    reflection: { type: String, default: '' },
    gallery: {
      type: [{ label: String, ref: String, url: String }],
      default: [],
    },
    thumbnail: { type: String, default: '' },
    thumbnailAlt: { type: String, default: '' },
    mediaNote: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 100, index: true },
    accent: { type: String, default: 'grid' },
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
  },
  { timestamps: true, strict: false, toJSON: jsonOptions },
)

projectSchema.index({ published: 1, order: 1 })

export const Project = mongoose.models.Project || mongoose.model('Project', projectSchema)
export default Project
