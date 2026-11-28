/**
 * IndexedDB storage for binary assets (portrait override, project imagery, CV PDF).
 * LocalStorage holds metadata only; blobs live here.
 */
const DB_NAME = 'ibsam-assets'
const DB_VERSION = 1
const STORE = 'files'

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024
export const MAX_PDF_BYTES = 8 * 1024 * 1024

const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']

let dbPromise = null

function openDatabase() {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB is not available in this browser.'))
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)
      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'id' })
        }
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error || new Error('Could not open IndexedDB.'))
    })
  }
  return dbPromise
}

function runTransaction(mode, operation) {
  return openDatabase().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode)
        const store = tx.objectStore(STORE)
        let request
        try {
          request = operation(store)
        } catch (error) {
          reject(error)
          return
        }
        // `request.result` throws until the transaction finishes, so it is read
        // inside oncomplete rather than straight after the call.
        tx.oncomplete = () => {
          try {
            resolve(request ? request.result : undefined)
          } catch (error) {
            reject(error)
          }
        }
        tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed.'))
        tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted.'))
      }),
  )
}

export function validateImageFile(file) {
  if (!file) return { ok: false, error: 'Choose a file first.' }
  if (!allowedImageTypes.includes(file.type)) {
    return { ok: false, error: 'Use a JPG, PNG, WebP, AVIF or GIF image.' }
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false, error: 'Images must be 4 MB or smaller.' }
  }
  return { ok: true }
}

export function validatePdfFile(file) {
  if (!file) return { ok: false, error: 'Choose a file first.' }
  if (file.type !== 'application/pdf') return { ok: false, error: 'The CV must be a PDF file.' }
  if (file.size > MAX_PDF_BYTES) return { ok: false, error: 'PDFs must be 8 MB or smaller.' }
  return { ok: true }
}

function newId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `asset-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

async function putAsset(file, kind) {
  const id = newId()
  const record = {
    id,
    kind,
    name: file.name,
    type: file.type,
    size: file.size,
    blob: file,
    createdAt: new Date().toISOString(),
  }
  await runTransaction('readwrite', (store) => store.put(record))
  return { id, name: file.name, type: file.type, size: file.size }
}

export function saveImage(file) {
  const check = validateImageFile(file)
  if (!check.ok) return Promise.reject(new Error(check.error))
  return putAsset(file, 'image')
}

export function savePdf(file) {
  const check = validatePdfFile(file)
  if (!check.ok) return Promise.reject(new Error(check.error))
  return putAsset(file, 'pdf')
}

export async function getAsset(id) {
  if (!id) return null
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const request = tx.objectStore(STORE).get(id)
    request.onsuccess = () => resolve(request.result || null)
    request.onerror = () => reject(request.error)
  })
}

export async function deleteAsset(id) {
  if (!id) return
  await runTransaction('readwrite', (store) => store.delete(id))
}

export async function listAssets() {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const request = tx.objectStore(STORE).getAll()
    request.onsuccess = () => resolve(request.result || [])
    request.onerror = () => reject(request.error)
  })
}

/** Creates an object URL for an asset and revokes it on demand. */
export async function createAssetUrl(id) {
  const asset = await getAsset(id)
  if (!asset || !asset.blob) return null
  return URL.createObjectURL(asset.blob)
}

export default {
  saveImage,
  savePdf,
  getAsset,
  deleteAsset,
  listAssets,
  validateImageFile,
  validatePdfFile,
  createAssetUrl,
  MAX_IMAGE_BYTES,
  MAX_PDF_BYTES,
}
