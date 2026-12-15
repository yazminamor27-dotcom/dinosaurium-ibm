// Falla si hay emojis en el código de la web. Regla del proyecto: usar react-icons
// (componente <Icon> + src/icons.ts) en lugar de emojis.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const EMOJI = /[\p{Extended_Pictographic}\u{FE0F}\u{20E3}]/u
const roots = ['src', 'index.html']
const hits = []

const walk = (p) => {
  if (statSync(p).isDirectory()) return readdirSync(p).forEach((f) => walk(join(p, f)))
  if (!/\.(tsx?|jsx?|css|html|json)$/.test(p)) return
  readFileSync(p, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      const m = line.match(EMOJI)
      if (m) hits.push(`${p}:${i + 1}  "${m[0]}"  ${line.trim().slice(0, 100)}`)
    })
}
roots.forEach(walk)

if (hits.length) {
  console.error('Emojis encontrados (usen <Icon name="..."> de react-icons):\n' + hits.join('\n'))
  process.exit(1)
}
console.log('Sin emojis en la web.')
