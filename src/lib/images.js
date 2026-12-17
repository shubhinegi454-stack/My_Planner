// Vision-board pictures live in IndexedDB so they don't fill LocalStorage.
const mem = new Map()
const open = () => new Promise((res, rej) => {
  const r = indexedDB.open('project-me', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('img')
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error)
})
const run = async (mode, fn) => {
  const db = await open()
  return new Promise((res, rej) => { const t = db.transaction('img', mode); const q = fn(t.objectStore('img')); t.oncomplete = () => res(q.result); t.onerror = t.onabort = () => rej(t.error) })
}
export async function putImage(id, data) { mem.set(id, data); try { await run('readwrite', s => s.put(data, id)); return true } catch { return false } }
export async function getImage(id) { if (mem.has(id)) return mem.get(id); try { return await run('readonly', s => s.get(id)) } catch { return null } }
export async function delImage(id) { mem.delete(id); try { await run('readwrite', s => s.delete(id)) } catch {} }
export async function clearImages() { mem.clear(); try { await run('readwrite', s => s.clear()) } catch {} }
export function shrink(file, max = 1000) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas')
      c.width = img.width * k; c.height = img.height * k
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url)
      res(c.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')) }
    img.src = url
  })
}
