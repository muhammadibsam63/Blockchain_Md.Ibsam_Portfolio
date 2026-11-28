/** Shared schema options: every document is serialised with a string `id`. */
export const jsonOptions = {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = String(ret._id)
    delete ret._id
    return ret
  },
}

const slugifyValue = (value) =>
  String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')

export const slugify = slugifyValue

export function uniqueSlug(base, taken, suffix = '') {
  const root = slugifyValue(base) || 'project'
  const candidate = suffix ? `${root}-${suffix}` : root
  if (!taken.has(candidate)) return candidate
  let index = 2
  while (taken.has(`${root}-${index}`)) index += 1
  return `${root}-${index}`
}
