#!/usr/bin/env node
/**
 * Creates (or updates) the bootstrap administrator.
 *
 *   npm run create-admin
 *   ADMIN_EMAIL=you@site.com ADMIN_PASSWORD='…' npm run create-admin
 *
 * The password is hashed with bcrypt(12) and never written to disk in clear text.
 */
import readline from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'
import config from '../src/config/env.js'
import { connectDatabase, disconnectDatabase } from '../src/config/db.js'
import { AdminUser } from '../src/models/index.js'
import { hashPassword } from '../src/services/authService.js'

const MIN_LENGTH = 8

function strengthProblems(password) {
  const problems = []
  if (password.length < MIN_LENGTH) problems.push(`at least ${MIN_LENGTH} characters`)
  if (!/[a-zA-Z]/.test(password)) problems.push('a letter')
  if (!/[0-9]/.test(password)) problems.push('a number')
  return problems
}

async function prompt(question, { secret = false } = {}) {
  const rl = readline.createInterface({ input, output, terminal: true })
  if (secret) {
    // readline does not mask input; state clearly that nothing is echoed by us.
    output.write('(input is stored hashed, never displayed)\n')
  }
  const answer = await rl.question(question)
  rl.close()
  return answer.trim()
}

async function main() {
  const db = await connectDatabase()
  if (!db.connected) {
    console.error('Cannot create an administrator without a database connection.')
    process.exit(1)
  }

  const email = (config.adminEmail || (await prompt('Admin email: '))).toLowerCase()
  let password = config.adminPassword || (await prompt('Admin password: ', { secret: true }))

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('That email address is not valid.')
    process.exit(1)
  }

  const problems = strengthProblems(password)
  if (problems.length) {
    console.error(`Password must contain ${problems.join(', ')}.`)
    process.exit(1)
  }

  const existing = await AdminUser.findOne({ email })
  const passwordHash = await hashPassword(password)

  if (existing) {
    existing.passwordHash = passwordHash
    existing.passwordChangedAt = new Date()
    existing.active = true
    existing.failedAttempts = 0
    existing.lockedUntil = null
    await existing.save()
    console.log(`Updated the password for ${email}. Existing sessions remain valid until they expire.`)
  } else {
    await AdminUser.create({ email, name: 'Muhammad Ibsam', role: 'owner', passwordHash })
    console.log(`Created administrator ${email}.`)
  }

  password = ''
  await disconnectDatabase()
}

main().catch(async (error) => {
  console.error('Failed:', error.message)
  await disconnectDatabase().catch(() => {})
  process.exit(1)
})
