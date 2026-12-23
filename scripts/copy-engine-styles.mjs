import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'

const library = new URL('../library/', import.meta.url)
const engineStyles = await readFile(new URL('../src/dom/engines.css', import.meta.url), 'utf8')
await writeFile(new URL('engines.css', library), engineStyles.replace(/\r\n/g, '\n'))
const domTypes = await readFile(new URL('../src/dom/index.d.ts', import.meta.url), 'utf8')
await mkdir(new URL('types/dom/', library), { recursive: true })
await writeFile(new URL('types/dom/index.d.ts', library), domTypes.replace(/\r\n/g, '\n'))
for (const name of ['styles.css', 'dom-styles.css']) {
  const url = new URL(name, library)
  const source = await readFile(url, 'utf8')
  const fonts = [...source.matchAll(/url\((?:["'])?(?:\.\.\/|\/|\.\/)?([\w-]+\.woff2)(?:["'])?\)/g)]
  if (fonts.length !== 3) throw new Error(`Missing local font references in ${name}`)
  await Promise.all(fonts.map(([, font]) => stat(new URL(font, library))))
  await writeFile(url, source.replace(/url\((?:["'])?(?:\.\.\/|\/|\.\/)?([\w-]+\.woff2)(?:["'])?\)/g, 'url(./$1)'))
}
