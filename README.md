# IBSAM® — Full-Stack Portfolio & Control Studio

The portfolio of **Muhammad Ibsam** (Blockchain / Web3 / Full-Stack Developer), rebuilt as a
production-shaped application: an editorial React front end, a Node/Express API, MongoDB
persistence, Cloudinary-ready media, and a server-authenticated admin studio that publishes
content to the live site without a rebuild.

```
frontend/  →  React 19 + Vite 7 + Three.js + GSAP            (this repository root)
backend/   →  Node 20+ · Express 4 · Mongoose 8 · MongoDB
```

The palette is fixed: `#050505 / #0B0B0B / #111111 / #72FF00 / #F5F5F5 / #999999 / #666666 / #292929`.
No purple, no cyan, no rainbow gradients, no custom cursor.

---

## 1. What is real here

| Area | Status |
| --- | --- |
| Public pages | Server-rendered content from `/api/content`, with an offline cache fallback |
| Admin sign-in | Server-verified password (bcrypt, cost 12) + HttpOnly session cookie + CSRF |
| CMS CRUD | Projects, Skills, Experience, Education, Certifications, Profile, Settings — all persisted in MongoDB |
| Media | Upload → Cloudinary when credentials exist, local `backend/uploads` otherwise; MIME + magic-byte validation, 5 MB cap |
| Resume | PDF upload published to the public CV button, with the bundled PDF as fallback |
| Contact | Validated, rate-limited, stored in an admin inbox, honeypot spam trap |
| Backup | JSON export, dry-run validation, typed `RESTORE` confirmation; admins never exported or imported |
| Audit | Append-only activity log for every mutation, viewable in the studio |
| Tests | 25 integration tests against a real MongoDB (`mongodb-memory-server`) |

**Not real yet (needs your credentials):** Cloudinary and SMTP delivery. Both are implemented and
tested locally against the fallback path; see [§8](#8-external-services-still-required).

---

## 2. Quick start

```bash
# 1. Check Node, install dependencies, generate backend/.env with a random secret
node scripts/setup.mjs

# 2. Start a database
#    a) MongoDB installed locally, or an Atlas URI in backend/.env, or
#    b) nothing installed → temporary in-memory MongoDB:
cd backend && npm run db          # terminal 1 (stays running)

# 3. Create the first administrator
cd backend && npm run create-admin

# 4. Run both processes
cd backend && npm run dev         # terminal 2 → API on http://127.0.0.1:4000
npm run dev                       # terminal 3 → site on http://127.0.0.1:5173
```

Open <http://127.0.0.1:5173/login>. On a fresh database the site still renders the content bundled
with the build; open **Settings → Content → Import bundled content** once to make MongoDB the
source of truth.

`npm run db` uses `mongodb-memory-server`: the database lives in a temp directory and is discarded
when the process stops. Use a real MongoDB or Atlas for anything you want to keep.

---

## 3. Environment

Two env files, both git-ignored, both created from examples by the setup script.

**`backend/.env`**

| Variable | Required | Purpose |
| --- | --- | --- |
| `NODE_ENV` | yes | `development` / `production` |
| `PORT` | yes | API port (default 4000) |
| `CLIENT_ORIGIN` | yes | Comma-separated allowed browser origins (CORS + Origin check) |
| `MONGODB_URI` | yes | Local or Atlas connection string |
| `SESSION_SECRET` | yes | 32+ chars; HMAC for session/CSRF tokens |
| `COOKIE_SAMESITE` | no | `lax` (default, same-origin proxy) or `none` (cross-site + HTTPS) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | for CLI | Used only by `npm run create-admin` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER` | no | Enables Cloudinary uploads |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_TO` | no | Enables email notification |

**`.env` (frontend)**

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Leave empty to call `/api` on the same origin (proxied by Vite / your host). Set only when the API is on another origin. |

`scripts/setup.mjs` never overwrites an existing `.env`, generates `SESSION_SECRET` with a CSPRNG,
validates what it can and lists exactly which values only you can supply.

---

## 4. Architecture

```
backend/
├── src/
│   ├── app.js                  Express app: helmet, CORS, cookies, routes, error handler
│   ├── server.js               bootstrap, real bound-port logging, graceful shutdown
│   ├── config/                 env validation, Mongo connection, Cloudinary
│   ├── models/                 AdminUser, Session, Project, Skill, Experience, Education,
│   │                           Certification, Profile, Settings, MediaAsset, ActivityLog, Message
│   ├── middleware/             auth + CSRF + DB guard, zod validation, rate limits, errors
│   ├── routes/                 auth, public, contact, collections, media, singletons, backup, health
│   ├── services/               authService (sessions/CSRF/hashing), mediaService (upload pipeline)
│   └── utils/                  logger, HttpError, serialisers, search
├── scripts/                    create-admin, seed, dev-db
└── tests/api.test.js           25 integration tests
```

**Data flow.** The browser loads `/api/content` once (ETag revalidation, `Cache-Control: no-cache`
so an editor always sees the latest save). Admin mutations go through `PortfolioContext`, which
updates optimistically, calls the API, then re-reads the published content. If the API is offline
the UI says so and falls back to the last published copy cached in `localStorage` — it never
silently pretends a write succeeded.

**Auth.** `POST /api/auth/login` verifies bcrypt, creates a `Session` document holding HMACs of a
random token and a CSRF token, and sets two cookies: `ibsam_admin_sid` (HttpOnly) and `ibsam_csrf`
(readable, double-submit). Every mutating admin request must send `x-csrf-token`, come from an allowed
`Origin`, and carry a live session. Five failed logins lock the account for 15 minutes.

Full endpoint list: [`docs/API.md`](docs/API.md).

---

## 5. Admin studio

`/login` → `/admin`

| Module | What it does |
| --- | --- |
| Overview | Real counts, database name, integration status, unread messages, last sync |
| Projects | Create, edit, delete, duplicate, reorder, feature, publish/unpublish, gallery images |
| Skills / Experience / Education / Certifications | Full CRUD, reorder, visibility, image fields |
| Profile | Identity, narrative, portrait upload, availability |
| CV / Resume | Upload/replace/remove the PDF; publishes to the public Download CV button |
| Media library | Upload with folder + alt text, search, copy URL, delete (storage-aware) |
| Inbox | Read, archive, reply, delete contact messages |
| Settings | SEO/metadata, canonical URL, OG image, footer, bundled-content import |
| Backup & restore | Export, dry-run plan, typed confirmation, applied-report |
| Activity logs | Filterable audit trail |
| Security | Password change (12+ chars, mixed), active sessions, revoke others |

---

## 6. Security model

- No credential in the bundle; `src/config/adminConfig.js` was removed entirely.
- bcrypt (cost 12) hashes; constant-work comparison for unknown accounts.
- Session tokens are random 32-byte values; the database stores only HMAC-SHA256.
- CSRF: double-submit token bound to the session, plus Origin allow-list.
- Rate limits: 400 requests/15 min per IP, 10 logins/15 min, 5 contact messages/hour, 60 uploads/hour.
- Uploads: MIME allow-list **and** magic-byte verification, 5 MB cap, random filenames,
  path-traversal guard on delete, `X-Content-Type-Options: nosniff`.
- Password change and "revoke sessions" invalidate every other session.
- Backups exclude admin accounts, sessions and secrets.
- Helmet, `x-powered-by` disabled, JSON body cap 2 MB, centralised error handler that never leaks
  stack traces in production.

---

## 7. Testing

```bash
cd backend && npm test      # 25 integration tests, real MongoDB, ~7 s
npm run build               # frontend production build
```

The suite covers: health/DB state, unauthenticated rejection, wrong password, payload validation,
cookie flags, CSRF rejection, foreign-Origin rejection, project create/update/delete/reorder,
slug collision handling, publish/unpublish visibility on the public endpoint, skills CRUD, profile
singleton, backup export without credentials, restore dry-run + typed confirmation + admin
preservation, activity logging, contact validation/storage/honeypot, and logout.

---

## 8. External services still required

| Service | Needed for | How to finish |
| --- | --- | --- |
| **MongoDB Atlas** (or local MongoDB) | Persistence in production | Put the URI in `MONGODB_URI`, restart |
| **Cloudinary** | Cloud media in production | Add the three credentials to `backend/.env` (or your host's env). Without them uploads are stored on disk under `backend/uploads` and served at `/uploads/*` |
| **SMTP** | Email notification of contact messages | Add `SMTP_*` + `CONTACT_TO`. Without it messages are stored and shown in the Inbox; the API never claims an email was sent |
| **Hosting** | Public URL | See §9 |

Nothing in this repository invents a credential, and no test claims these are connected.

---

## 9. Deployment

**Frontend (Vercel)** — root directory, build `npm run build`, output `dist`. `vercel.json` already
sets SPA rewrites, immutable asset caching and basic security headers.

**Backend (Render / Railway / Fly / a VPS)** — root `backend`, build `npm install`, start
`npm start`, health check `/api/health`. Set every variable from `backend/.env.example`
(`NODE_ENV=production`, real `CLIENT_ORIGIN`, `COOKIE_SAMESITE`).

Pick **one** of these two cookie strategies:

1. **Same-origin proxy (recommended).** Keep `COOKIE_SAMESITE=lax`. Add rewrites in `vercel.json`
   *above* the SPA catch-all that forward `/api/(.*)` and `/uploads/(.*)` to your API host, and leave
   `VITE_API_URL` empty. The session cookie is then first-party.
2. **Cross-site API.** Set `VITE_API_URL=https://api.yourdomain.com`, add that origin to
   `CLIENT_ORIGIN`, and set `COOKIE_SAMESITE=none`. Requires HTTPS on both ends.

After the first production deploy: `npm run create-admin` against the production database (or run it
locally with the Atlas URI), sign in, and import the bundled content once.

---

## 10. Design & content honesty

- Editorial typography, sharp grids, `#72FF00` used as an accent rather than a wash.
- GSAP/ScrollTrigger choreography, Three.js sculptures lazy-loaded with a CSS fallback; every
  animation is a `from` tween so content is never hidden, and `prefers-reduced-motion` disables motion.
- No circular custom cursor.
- Project thumbnails are real captures of each project's own published site
  (`public/images/projects/*`), labelled as references. Ownership, contracts, dates and stacks stay
  empty until they are verified and entered in the studio — the UI says so instead of guessing.
- The portrait at `public/images/ibsam-profile.jpg` is the owner's original file, untouched.

© IBSAM® — Muhammad Ibsam.
