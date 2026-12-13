// Exercise the same TS, TSX and extensionless imports as the studio in Node.
import { registerHooks, createRequire } from 'node:module'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const require = createRequire(new URL('../next/package.json', import.meta.url))
const ts = require('typescript')
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && context.parentURL?.startsWith('file:')) {
      const url = new URL(specifier, context.parentURL)
      if (!/\.\w+$/.test(url.pathname)) {
        for (const ext of ['.ts','.tsx','.js']) {
          if (existsSync(new URL(url.href + ext))) return next(specifier + ext, context)
        }
      }
    }
    return next(specifier, context)
  },
  load(url, context, next) {
    if (!url.startsWith('file:') || !/\.tsx?$/.test(url)) return next(url, context)
    const fileName = fileURLToPath(url)
    const {outputText} = ts.transpileModule(readFileSync(fileName, 'utf8'), {
      fileName, compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX }
    })
    return {format:'module', source: outputText, shortCircuit:true}
  }
})
