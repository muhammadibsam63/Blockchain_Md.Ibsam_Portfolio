/**
 * Shared helpers for the CMS collection routes.
 */
export function present(doc) {
  if (!doc) return null
  const plain = typeof doc.toObject === 'function' ? doc.toObject({ virtuals: true }) : { ...doc }
  const { _id, __v, ...rest } = plain
  return { id: String(plain.id || _id), ...rest }
}

export function presentMany(docs) {
  return docs.map(present)
}

/** Escapes user input before it is used inside a RegExp for search. */
export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function pagination(query, { defaultLimit = 50, maxLimit = 200 } = {}) {
  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.min(maxLimit, Math.max(1, Number(query.limit) || defaultLimit))
  return { page, limit, skip: (page - 1) * limit }
}

/** Assigns sequential order values from an explicit id list. */
export async function applyOrder(Model, ids) {
  const updates = ids.map((id, index) =>
    Model.updateOne({ _id: id }, { $set: { order: index + 1 } }),
  )
  await Promise.all(updates)
  return ids.length
}
