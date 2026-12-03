import { readFileSync, writeFileSync } from 'node:fs'
const encoded = readFileSync(new URL('./assets/admin-shield.png.base64', import.meta.url), 'utf8').trim()
writeFileSync(new URL('../public/admin-shield.png', import.meta.url), Buffer.from(encoded, 'base64'))
