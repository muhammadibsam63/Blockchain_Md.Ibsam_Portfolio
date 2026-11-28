import mongoose from 'mongoose'
import { jsonOptions } from './shared.js'

/** Singleton document holding the public profile. */
const profileSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'profile', unique: true },
    name: { type: String, default: '' },
    role: { type: String, default: '' },
    title: { type: String, default: '' },
    headline: { type: String, default: '' },
    intro: { type: String, default: '' },
    bio: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    location: { type: String, default: '' },
    availability: { type: String, default: '' },
    available: { type: Boolean, default: true },
    photo: { type: String, default: '' },
    resumeUrl: { type: String, default: '' },
    socials: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, strict: false, toJSON: jsonOptions },
)

export const Profile = mongoose.models.Profile || mongoose.model('Profile', profileSchema)
export default Profile
