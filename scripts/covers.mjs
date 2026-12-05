// scripts/covers.mjs -- saves the landing page's covers (DEMO_PRODUCTS in src/config.js) to
// public/covers/<ASIN>.jpg, so the page shows them without internet, e.g. at a presentation. The app
// uses a saved copy when there is one and the remote image otherwise. public/covers/ is not committed:
// the images belong to their publishers and are served by Open Library and the Cover Art Archive.
//
//   npm run covers

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DEMO_PRODUCTS } from '../src/config.js'

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'covers')
mkdirSync(out, { recursive: true })

let failed = 0
for (const p of DEMO_PRODUCTS.filter(p => p.cover)) {
  try {
    const res = await fetch(p.cover, { redirect: 'follow' })
    const type = res.headers.get('content-type') || ''
    if (!res.ok || !type.startsWith('image/')) throw new Error(`HTTP ${res.status}, ${type || 'no content type'}`)
    writeFileSync(join(out, `${p.asin}.jpg`), Buffer.from(await res.arrayBuffer()))
    console.log(`${p.asin}: saved`)
  } catch (error) {
    failed += 1
    console.error(`${p.asin}: not saved (${error.message}) from ${p.cover}`)
  }
}
console.log(`\n${DEMO_PRODUCTS.length - failed} of ${DEMO_PRODUCTS.length} covers in ${out}`)
process.exit(failed ? 1 : 0)
