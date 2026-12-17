// Saves a file: through the Claude viewer's download capability when published there, else a normal browser download.
export async function saveFile(filename, text) {
  if (window.claude?.use) {
    const d = await window.claude.use('downloads')
    if (!d) return false
    try { await d.save({ filename, data: text }); return true } catch { return false }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = filename; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  return true
}
