import { copyFile, readFile, stat, writeFile } from 'node:fs/promises'

const library = new URL('../library/', import.meta.url)
await copyFile(new URL('../src/dom/engines.css', import.meta.url), new URL('engines.css', library))
for (const name of ['styles.css', 'dom-styles.css']) {
  const url = new URL(name, library)
  const source = await readFile(url, 'utf8')
  const fonts = [...source.matchAll(/url\((?:["'])?(?:\.\.\/|\/|\.\/)?([\w-]+\.woff2)(?:["'])?\)/g)]
  if (fonts.length !== 3) throw new Error(`Missing local font references in ${name}`)
  await Promise.all(fonts.map(([, font]) => stat(new URL(font, library))))
  await writeFile(url, source.replace(/url\((?:["'])?(?:\.\.\/|\/|\.\/)?([\w-]+\.woff2)(?:["'])?\)/g, 'url(./$1)'))
}
