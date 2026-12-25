import { copyText } from './payload.mjs'

const options = [['path', 'File path'], ['date', 'Last modified date'], ['link', 'Link to the file'], ['images', 'Image references']]

function imageRefs(text) {
  return [...new Set([...text.matchAll(/!\[[^\]\n]*\]\(([^\s)]+)\)|!\[\[([^\]|\n]+)(?:\|[^\]\n]*)?\]\]/g)].map(match => match[1] ?? match[2]))]
}

export function activate(loam) {
  const h = loam.ui.h
  const status = h('output', { 'aria-live': 'polite' })
  document.body.append(status)
  let dialog
  const close = () => { dialog?.remove(); dialog = null }
  async function copy(files, file, include) {
    status.textContent = ''
    try {
      const body = files.readText(file.root, file.path).then(text => {
        const data = { name: file.path.split('/').at(-1), text }
        if (include.path) data.path = file.path
        if (include.date) data.date = file.row?.modified
        if (include.link) data.url = new URL(`/files/${[file.root, ...file.path.split('/')].map(encodeURIComponent).join('/')}`, location.origin).href
        if (include.images) data.images = imageRefs(text)
        return new Blob([copyText(data, include)], { type: 'text/plain' })
      })
      body.catch(() => {})
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': body })])
      status.textContent = 'Copied for AI.'
    } catch {
      status.textContent = 'Could not copy the file.'
    }
  }
  function showOptions(files, file) {
    close()
    const checks = options.map(([key, label]) => [key, label, h('input', { type: 'checkbox' })])
    dialog = h('dialog', { 'aria-label': 'Copy options' },
      h('p', {}, 'Copy only the file name and text unless you select more.'),
      ...checks.map(([, label, input]) => h('p', {}, h('label', {}, input, ` ${label}`))),
      h('button', { type: 'button', onclick: () => {
        const include = Object.fromEntries(checks.map(([key, , input]) => [key, input.checked]))
        close()
        void copy(files, file, include)
      } }, 'Copy selected'),
      h('button', { type: 'button', onclick: close }, 'Cancel'))
    dialog.addEventListener('cancel', e => { e.preventDefault(); close() })
    document.body.append(dialog)
    dialog.showModal()
  }
  const action = loam.places.files.action.add({
    id: 'copy-for-ai.default', slot: 'action',
    when: ({ file }) => Boolean(file?.path && !file.loading && !file.error && /\.(md|markdown|csv)$/i.test(file.path)),
    render: ({ files, file }) => h('span', {},
      h('button', { type: 'button', onclick: () => copy(files, file, {}) }, 'Copy for AI'),
      h('button', { type: 'button', onclick: () => showOptions(files, file) }, 'Copy options')),
  })
  return () => { close(); action.remove(); status.remove() }
}
