#!/usr/bin/env node
/**
 * Imports a content export into an empty database.
 *
 *   npm run seed -- ../content-export.json
 *
 * Accepts either the studio backup format or the frontend JSON export
 * (`ibsam-portfolio-export.json`). Existing documents in the imported
 * collections are replaced. Administrators are never touched.
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { connectDatabase, disconnectDatabase } from '../src/config/db.js'
import {
  Project,
  Skill,
  Experience,
  Education,
  Certification,
  Profile,
  Settings,
} from '../src/models/index.js'

const MAP = {
  projects: Project,
  skills: Skill,
  experience: Experience,
  education: Education,
  certifications: Certification,
}

async function main() {
  const target = process.argv[2]
  if (!target) {
    console.error('Usage: npm run seed -- ./content-export.json')
    process.exit(1)
  }

  const raw = await fs.readFile(path.resolve(process.cwd(), target), 'utf8')
  const content = JSON.parse(raw)

  const db = await connectDatabase()
  if (!db.connected) {
    console.error('No database connection — set MONGODB_URI and start MongoDB.')
    process.exit(1)
  }

  let total = 0
  for (const [name, Model] of Object.entries(MAP)) {
    const items = Array.isArray(content[name]) ? content[name] : null
    if (!items) continue
    const docs = items.map((item, index) => {
      const clean = { ...item }
      delete clean._id
      delete clean.id
      delete clean.createdAt
      delete clean.updatedAt
      delete clean.__v
      if (clean.order == null) clean.order = index + 1
      return clean
    })
    await Model.deleteMany({})
    if (docs.length) {
      await Model.insertMany(docs, { ordered: false }).catch((error) => {
        if (!error?.writeErrors?.length) throw error
        console.warn(`${name}: ${error.writeErrors.length} record(s) rejected`)
      })
    }
    total += docs.length
    console.log(`${name}: ${docs.length}`)
  }

  if (content.profile && typeof content.profile === 'object') {
    const payload = { ...content.profile }
    delete payload._id
    delete payload.id
    await Profile.findOneAndUpdate({ key: 'profile' }, { $set: { ...payload, key: 'profile' } }, { upsert: true })
    console.log('profile: saved')
  }
  if (content.settings && typeof content.settings === 'object') {
    const payload = { ...content.settings }
    delete payload._id
    delete payload.id
    delete payload.key
    await Settings.findOneAndUpdate({ key: 'settings' }, { $set: { ...payload, key: 'settings' } }, { upsert: true })
    console.log('settings: saved')
  }

  console.log(`Done — ${total} documents imported.`)
  await disconnectDatabase()
}

main().catch(async (error) => {
  console.error('Seed failed:', error.message)
  await disconnectDatabase().catch(() => {})
  process.exit(1)
})
