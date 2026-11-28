import mongoose from 'mongoose'
import { jsonOptions } from './shared.js'

/** Singleton document holding site-wide settings (SEO, social, CV, footer). */
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'settings', unique: true },
    siteTitle: { type: String, default: '' },
    siteDescription: { type: String, default: '' },
    siteUrl: { type: String, default: '' },
    footerNote: { type: String, default: '' },
    cvAssetId: { type: String, default: '' },
    cvName: { type: String, default: '' },
    cvUrl: { type: String, default: '' },
    ogImage: { type: String, default: '' },
    contactEmail: { type: String, default: '' },
    socials: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, strict: false, toJSON: jsonOptions },
)

export const Settings = mongoose.models.Settings || mongoose.model('Settings', settingsSchema)
export default Settings
