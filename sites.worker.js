/**
 * Freebuff Sites entry point.
 *
 * This deploy serves the built frontend from `dist`. The Express/MongoDB API in
 * `backend/` is not part of this Worker: it needs a Node host and a MongoDB
 * database, so the site runs from the content bundled into the build.
 */
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request)
  },
}
