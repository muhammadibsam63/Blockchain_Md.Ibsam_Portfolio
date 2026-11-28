/**
 * Integration tests against a real MongoDB instance provided by
 * mongodb-memory-server, exercising the same Express app used in production.
 *
 *   npm test
 */
import test, { before, after, describe } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'

process.env.NODE_ENV = 'test'
process.env.SESSION_SECRET = 'test-secret-'.padEnd(48, 'x')
process.env.CLIENT_ORIGIN = 'http://localhost:5173'
process.env.PORT = '0'

let mongod
let app
let agent

const ADMIN = { email: 'owner@example.com', password: 'Str0ngLocalPass!2026' }

async function bootstrap() {
  const { MongoMemoryServer } = await import('mongodb-memory-server')
  mongod = await MongoMemoryServer.create()
  process.env.MONGODB_URI = mongod.getUri('ibsam_test')

  const { connectDatabase } = await import('../src/config/db.js')
  const { createApp } = await import('../src/app.js')
  const { AdminUser } = await import('../src/models/index.js')
  const { hashPassword } = await import('../src/services/authService.js')

  const result = await connectDatabase(process.env.MONGODB_URI)
  assert.equal(result.connected, true, 'database should connect')

  await AdminUser.create({
    email: ADMIN.email,
    name: 'Test Owner',
    role: 'owner',
    passwordHash: await hashPassword(ADMIN.password),
  })

  app = createApp()
  agent = request.agent(app)
}

before(async () => {
  await bootstrap()
}, { timeout: 300_000 })

after(async () => {
  const { disconnectDatabase } = await import('../src/config/db.js')
  await disconnectDatabase()
  if (mongod) await mongod.stop()
})

function csrfFrom(response) {
  const cookies = response.headers['set-cookie'] || []
  const raw = cookies.find((cookie) => cookie.startsWith('ibsam_csrf='))
  return raw ? decodeURIComponent(raw.split(';')[0].split('=')[1]) : ''
}

describe('health', () => {
  test('reports a connected database', async () => {
    const res = await request(app).get('/api/health')
    assert.equal(res.status, 200)
    assert.equal(res.body.data.database.connected, true)
    assert.equal(res.body.data.status, 'ready')
  })
})

describe('authentication', () => {
  test('rejects unauthenticated admin access', async () => {
    const res = await agent.get('/api/admin/projects')
    assert.equal(res.status, 401)
  })

  test('rejects a wrong password without revealing which field failed', async () => {
    const res = await agent.post('/api/auth/login').send({ email: ADMIN.email, password: 'wrong-password' })
    assert.equal(res.status, 401)
    assert.match(res.body.error.message, /credentials/i)
  })

  test('validates the login payload', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'not-an-email', password: '' })
    assert.equal(res.status, 400)
    assert.ok(res.body.error.fields.email)
  })

  test('signs in and issues HttpOnly session + CSRF cookies', async () => {
    const res = await agent.post('/api/auth/login').send(ADMIN)
    assert.equal(res.status, 200)
    const cookies = res.headers['set-cookie'].join(';')
    assert.match(cookies, /ibsam_admin_sid=/)
    assert.match(cookies, /HttpOnly/i)
    assert.match(cookies, /ibsam_csrf=/)
    assert.ok(res.body.data.admin.email === ADMIN.email)
    assert.ok(!JSON.stringify(res.body).includes('passwordHash'))
  })

  test('session endpoint reports the authenticated admin', async () => {
    const res = await agent.get('/api/auth/session')
    assert.equal(res.status, 200)
    assert.equal(res.body.data.authenticated, true)
    assert.equal(res.body.data.admin.email, ADMIN.email)
  })
})

describe('admin CMS', () => {
  let csrf = ''
  let projectId = ''

  test('blocks mutations without a CSRF token', async () => {
    const res = await agent
      .post('/api/admin/projects')
      .send({ title: 'No token', summary: 'Should be rejected' })
    assert.equal(res.status, 403)
  })

  test('creates a project with a generated unique slug', async () => {
    const login = await agent.post('/api/auth/login').send(ADMIN)
    csrf = csrfFrom(login)

    const res = await agent
      .post('/api/admin/projects')
      .set('x-csrf-token', csrf)
      .send({
        title: 'Test Protocol',
        summary: 'A real summary for the test project.',
        overview: 'Overview text.',
        category: 'DeFi',
        technologies: ['React', 'Solidity'],
        published: true,
      })

    assert.equal(res.status, 201)
    assert.equal(res.body.data.slug, 'test-protocol')
    assert.equal(res.body.data.order, 1)
    projectId = res.body.data.id
    assert.ok(projectId)
  })

  test('resolves slug collisions instead of failing', async () => {
    const res = await agent
      .post('/api/admin/projects')
      .set('x-csrf-token', csrf)
      .send({ title: 'Test Protocol', summary: 'Duplicate title project.' })
    assert.equal(res.status, 201)
    assert.equal(res.body.data.slug, 'test-protocol-2')
  })

  test('exposes published content publicly', async () => {
    const res = await request(app).get('/api/content')
    assert.equal(res.status, 200)
    const slugs = res.body.data.projects.map((project) => project.slug)
    assert.ok(slugs.includes('test-protocol'))
  })

  test('hides unpublished projects from the public site', async () => {
    const updated = await agent
      .patch(`/api/admin/projects/${projectId}`)
      .set('x-csrf-token', csrf)
      .send({ published: false })
    assert.equal(updated.status, 200)

    const res = await request(app).get('/api/content')
    const slugs = res.body.data.projects.map((project) => project.slug)
    assert.ok(!slugs.includes('test-protocol'), 'unpublished project should not be public')

    const detail = await request(app).get('/api/projects/test-protocol')
    assert.equal(detail.status, 404)

    await agent
      .patch(`/api/admin/projects/${projectId}`)
      .set('x-csrf-token', csrf)
      .send({ published: true })
  })

  test('updates a project', async () => {
    const res = await agent
      .patch(`/api/admin/projects/${projectId}`)
      .set('x-csrf-token', csrf)
      .send({ subtitle: 'Updated subtitle', featured: true })
    assert.equal(res.status, 200)
    assert.equal(res.body.data.subtitle, 'Updated subtitle')
    assert.equal(res.body.data.featured, true)
  })

  test('rejects an update from a foreign origin', async () => {
    const res = await agent
      .patch(`/api/admin/projects/${projectId}`)
      .set('x-csrf-token', csrf)
      .set('Origin', 'https://evil.example.com')
      .send({ subtitle: 'hijacked' })
    assert.equal(res.status, 403)
  })

  test('reorders the collection', async () => {
    const list = await agent.get('/api/admin/projects')
    const ids = list.body.data.map((item) => item.id).reverse()
    const res = await agent.patch('/api/admin/projects/order').set('x-csrf-token', csrf).send({ ids })
    assert.equal(res.status, 200)
    const after = await agent.get('/api/admin/projects')
    assert.deepEqual(
      after.body.data.map((item) => item.id),
      ids,
    )
  })

  test('rejects an invalid technology payload gracefully', async () => {
    const res = await agent
      .post('/api/admin/projects')
      .set('x-csrf-token', csrf)
      .send({ summary: 'Missing title' })
    assert.equal(res.status, 400)
    assert.ok(res.body.error.fields.title)
  })

  test('handles collection CRUD for skills', async () => {
    const created = await agent
      .post('/api/admin/skills')
      .set('x-csrf-token', csrf)
      .send({ name: 'Solidity', category: 'Blockchain' })
    assert.equal(created.status, 201)
    const id = created.body.data.id

    const patched = await agent
      .patch(`/api/admin/skills/${id}`)
      .set('x-csrf-token', csrf)
      .send({ note: 'Smart contracts' })
    assert.equal(patched.status, 200)
    assert.equal(patched.body.data.note, 'Smart contracts')

    const removed = await agent.delete(`/api/admin/skills/${id}`).set('x-csrf-token', csrf)
    assert.equal(removed.status, 200)
  })

  test('saves the profile singleton', async () => {
    const res = await agent
      .put('/api/admin/profile')
      .set('x-csrf-token', csrf)
      .send({ name: 'Muhammad Ibsam', role: 'Blockchain Developer', email: 'hi@example.com' })
    assert.equal(res.status, 200)
    const publicProfile = await request(app).get('/api/profile')
    assert.equal(publicProfile.body.data.name, 'Muhammad Ibsam')
  })

  test('exports a backup that contains no admin accounts', async () => {
    const res = await agent.get('/api/admin/backup')
    assert.equal(res.status, 200)
    assert.equal(res.body.format, 'ibsam-portfolio-backup')
    assert.ok(Array.isArray(res.body.projects))
    const text = JSON.stringify(res.body)
    assert.ok(!text.includes('passwordHash'))
    assert.ok(!text.includes('owner@example.com'))
  })

  test('validates a restore plan before applying it', async () => {
    const res = await agent
      .post('/api/admin/backup/validate')
      .set('x-csrf-token', csrf)
      .send({ content: { projects: [{ title: 'X', slug: 'x', summary: 'y' }] } })
    assert.equal(res.status, 200)
    assert.equal(res.body.data.plan[0].collection, 'projects')
  })

  test('requires the RESTORE confirmation and never touches admins', async () => {
    const rejected = await agent
      .post('/api/admin/backup/restore')
      .set('x-csrf-token', csrf)
      .send({ confirmation: 'yes', content: { skills: [] } })
    assert.equal(rejected.status, 400)

    const accepted = await agent.post('/api/admin/restore-check-placeholder').send({})
    assert.equal(accepted.status, 404)

    const restored = await agent
      .post('/api/admin/backup/restore')
      .set('x-csrf-token', csrf)
      .send({
        confirmation: 'RESTORE',
        content: {
          skills: [{ name: 'React', category: 'Frontend', order: 1 }],
          projects: [{ title: 'Restored', slug: 'restored', summary: 'Restored project' }],
        },
      })
    assert.equal(restored.status, 200)

    const skills = await request(app).get('/api/content')
    assert.equal(skills.body.data.skills[0].name, 'React')
    assert.equal(skills.body.data.projects.length, 1)

    // The session still works, proving admins were not wiped.
    const session = await agent.get('/api/auth/session')
    assert.equal(session.body.data.authenticated, true)
  })

  test('records activity for audit', async () => {
    const res = await agent.get('/api/admin/logs')
    assert.equal(res.status, 200)
    assert.ok(res.body.data.length > 0)
    assert.ok(res.body.data.some((entry) => entry.action === 'restore'))
  })
})

describe('contact', () => {
  test('rejects invalid submissions', async () => {
    const res = await request(app)
      .post('/api/contact')
      .send({ name: 'A', email: 'nope', subject: 'hi', message: 'short' })
    assert.equal(res.status, 400)
    assert.ok(res.body.error.fields.email)
  })

  test('stores a valid message and exposes it to the admin inbox', async () => {
    const res = await request(app).post('/api/contact').send({
      name: 'Recruiter Name',
      email: 'recruiter@example.com',
      subject: 'Internship',
      message: 'We would like to discuss an internship opportunity with you.',
    })
    assert.equal(res.status, 201)
    assert.equal(res.body.data.stored, true)
    assert.equal(res.body.data.emailed, false)

    const login = await agent.post('/api/auth/login').send(ADMIN)
    const inbox = await agent.get('/api/contact/messages')
    assert.equal(inbox.status, 200)
    assert.ok(inbox.body.data.some((message) => message.email === 'recruiter@example.com'))
    assert.ok(csrfFrom(login))
  })

  test('accepts silently when the honeypot is filled', async () => {
    const res = await request(app).post('/api/contact').send({
      name: 'Bot',
      email: 'bot@example.com',
      subject: 'Spam',
      message: 'Buy cheap things from our website today.',
      company: 'Spam Co',
    })
    assert.equal(res.status, 202)
    assert.equal(res.body.data.stored, false)
  })
})

describe('session lifecycle', () => {
  test('logout clears the session cookie', async () => {
    const login = await agent.post('/api/auth/login').send(ADMIN)
    const csrf = csrfFrom(login)
    const res = await agent.post('/api/auth/logout').set('x-csrf-token', csrf).send({})
    assert.equal(res.status, 200)

    const session = await agent.get('/api/auth/session')
    assert.equal(session.body.data.authenticated, false)

    const blocked = await agent.get('/api/admin/projects')
    assert.equal(blocked.status, 401)
  })
})
