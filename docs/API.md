# IBSAM® API reference

Base URL: `/api` (proxied by Vite in development, or `VITE_API_URL` in production).

All responses are JSON in one of two shapes:

```json
{ "ok": true,  "data": …, "meta": { … } }
{ "ok": false, "error": { "message": "…", "fields": { "field": "…" } } }
```

Status codes: `200` ok, `201` created, `202` accepted (honeypot), `400` validation,
`401` unauthenticated, `403` CSRF/Origin/role, `404` missing, `409` conflict, `429` rate limited,
`503` database not connected.

---

## Health

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/health` | — | `status: ready \| degraded`, database name/state, integration flags, uptime |

---

## Authentication

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| POST | `/auth/login` | — | `{ email, password }` → sets `ibsam_admin_sid` (HttpOnly) + `ibsam_csrf` |
| GET | `/auth/session` | — | `{ authenticated, admin }`, `Cache-Control: no-store` |
| POST | `/auth/logout` | session + CSRF | Clears both cookies and deletes the session row |
| PUT | `/auth/password` | session + CSRF | `{ currentPassword, newPassword }`; signs out other sessions |
| GET | `/auth/sessions` | session | Active sessions with `current` flag |
| DELETE | `/auth/sessions` | session + CSRF | Revokes every session except the caller's |
| GET | `/auth/activity` | session | Latest 60 activity entries |

Rate limits: 10 login attempts per 15 minutes per IP, skipped on success. Five consecutive failures
lock the account for 15 minutes.

---

## Public content

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/content` | Aggregate of published profile, settings, projects, skills, experience, education, certifications |
| GET | `/projects?category=&featured=true` | Published projects, ordered |
| GET | `/projects/:slug` | Single published project (404 when unpublished) |
| GET | `/profile` | Profile singleton |
| GET | `/settings` | Settings singleton |

`Cache-Control: no-cache` with an ETag: cheap revalidation, but an editor's save is visible on the
next request instead of after a cache window.

---

## Contact

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| POST | `/contact` | — | `{ name, email, subject, message, company? }`; `company` is a honeypot. 5/hour per IP |
| GET | `/contact/messages` | session | Inbox, newest first |
| PATCH | `/contact/messages/:id` | session + CSRF | `{ status: unread \| read \| archived }` |
| DELETE | `/contact/messages/:id` | session + CSRF | Permanently deletes |

Response of a successful POST: `{ stored: true, emailed: false, note }` — `emailed` is only true when
an email transport is actually configured **and** delivery succeeded.

---

## Admin collections

Projects, skills, experience, education and certifications share one contract. Example with
`projects`; the other collections use `/admin/skills`, `/admin/experience`, `/admin/education`,
`/admin/certifications`.

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/admin/projects?search=&published=&page=&limit=` | Everything, including drafts |
| POST | `/admin/projects` | Creates; slug generated and de-duplicated |
| GET | `/admin/projects/:id` | Single document |
| PATCH | `/admin/projects/:id` | Partial update, validation applied |
| DELETE | `/admin/projects/:id` | Hard delete |
| PATCH | `/admin/projects/order` | `{ ids: [...] }` → sequential `order` |

Project payload (all fields optional except `title` and `summary`):

```json
{
  "title": "Uniswap V1 Clone",
  "slug": "uniswap-v1-clone",
  "subtitle": "Automated market maker interface",
  "category": "DeFi",
  "status": "Reference",
  "summary": "…",
  "overview": "…",
  "liveUrl": "https://…",
  "githubUrl": "",
  "technologies": ["React", "Solidity"],
  "features": ["…"],
  "architecture": "…",
  "reflection": "…",
  "gallery": [{ "label": "Swap", "ref": "/uploads/projects/…" }],
  "thumbnail": "/images/projects/uniswap-v1-clone/home.webp",
  "featured": true,
  "published": true,
  "order": 1,
  "accent": "grid"
}
```

---

## Profile, settings, resume

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/admin/profile` | Current singleton or `null` |
| PUT | `/admin/profile` | Upserts; unknown fields are preserved |
| GET | `/admin/settings` | Current singleton or `null` |
| PUT | `/admin/settings` | Upserts |
| POST | `/admin/resume` | `multipart/form-data`, field `file`, PDF only; publishes `cvUrl` |
| DELETE | `/admin/resume` | Deletes the file and clears `cvUrl`/`cvName` |

---

## Media

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/admin/media?search=&kind=&page=` | Paginated list + `meta.totalBytes` |
| POST | `/admin/media` | `multipart/form-data`: `file`, `folder`, `alt`. Images or PDF, ≤ 5 MB |
| PATCH | `/admin/media/:id` | `{ alt }` |
| DELETE | `/admin/media/:id` | Removes the object from Cloudinary or local disk |

Uploads are validated twice: declared MIME type and real file signature. Filenames are slugified and
randomised; the original name is kept as metadata.

---

## Backup & audit

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/admin/backup` | Content JSON (`format: ibsam-portfolio-backup`, `version: 2`) |
| POST | `/admin/backup/validate` | `{ content }` → per-collection plan, writes nothing |
| POST | `/admin/backup/restore` | `{ confirmation: "RESTORE", content, collections? }`; owner only |
| GET | `/admin/logs?search=&entity=&limit=` | Activity log, newest first |

Restore replaces documents in the listed collections, resolves duplicate project slugs, tolerates
partially invalid records, and never touches `AdminUser`, `Session` or secrets.

---

## Errors you will actually see

| Status | Body message | Cause |
| --- | --- | --- |
| 401 | `Sign in to continue.` | Missing/expired session |
| 403 | `Invalid or missing CSRF token.` | `x-csrf-token` header absent or not bound to the session |
| 403 | `Request origin is not allowed.` | `Origin` is neither this deployment's own host nor listed in `CLIENT_ORIGIN` |
| 400 | `Some fields need attention.` + `fields` | zod/mongoose validation |
| 409 | `That slug is already in use.` | Unique index conflict |
| 429 | `Too many sign-in attempts…` | Rate limit or account lock |
| 503 | `Database is not connected …` | `MONGODB_URI` missing or Mongo down |
