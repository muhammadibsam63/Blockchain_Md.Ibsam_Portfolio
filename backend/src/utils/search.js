/** Trims and length-caps a query-string search term. */
export function searchTerm(value) {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, 80)
}

export default searchTerm
