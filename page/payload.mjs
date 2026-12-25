export function copyText({ name, text, path, date, url, images }, include = {}) {
  if (!name || typeof text !== 'string') throw new TypeError('Select a readable text file.')
  const metadata = [`File: ${name.replace(/[\r\n]/g, ' ')}`]
  for (const [key, label, value] of [['path', 'Path', path], ['date', 'Date', date], ['link', 'Link', url], ['images', 'Images', images?.join(', ')]]) {
    if (include[key] === true && value) metadata.push(`${label}: ${String(value).replace(/[\r\n]/g, ' ')}`)
  }
  return `${metadata.join('\n')}\n\n${text}`
}
