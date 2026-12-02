// shots.mjs -- takes the three screenshots of the report's Section 4.5 from the running app, set up
// as the text describes them:
//   app_user.png     Hình 4.4: the C++/Windows programmer (customer A29SHMCIJG2NSO) with HAN on a1,
//                    on M6 and on the random set, plus GAT, top 5, "What they reviewed" opened
//   app_product.png  Hình 4.5: Effective C++ (ASIN 0201924889) with the same four models, top 5
//   app_models.png   Hình 4.6: the Models page
//
// First start the API (recommend_api.bat in HAN-improve, port 8000) and the UI (npm run dev in
// han-recommend, port 5173), and check that http://localhost:5173 says "13 models served". Then, in
// this folder:
//   npm install                 once: installs playwright-core (no browser download)
//   node shots.mjs [folder]     writes the three PNGs to the folder (default: this folder)
//
// It drives the Microsoft Edge that comes with Windows, in light mode, 1600 px wide (the app's full
// width) at twice the pixel density, and photographs each whole page. Optional settings (in cmd,
// "set NAME=value" before running it):
//   APP_URL       the app's address (default http://localhost:5173)
//   WIDTH         the page width in CSS pixels (default 1600)
//   BROWSER       msedge (default) or chrome
//   BROWSER_PATH  the full path of another Chromium-based browser (overrides BROWSER)

import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

const APP_URL = (process.env.APP_URL || 'http://localhost:5173').replace(/\/+$/, '')
const WIDTH = Number(process.env.WIDTH || 1600)
const OUT = resolve(process.argv[2] || '.')

// The four models of Hình 4.4 and 4.5 (the API's names for the result files) and the list length.
const MODELS = ['han_amazon_lp_v3_f6_a1_s1', 'han_amazon_lp_manual_6_s1', 'han_amazon_lp_rand6_d3_s1', 'gat_union_s1']
const VIEW = `size=custom&models=${MODELS.join(',')}&k=5`

const SHOTS = [
  { file: 'app_user.png', path: `/users/A29SHMCIJG2NSO?${VIEW}`, columns: MODELS.length, openLists: true },
  { file: 'app_product.png', path: `/products/0201924889?${VIEW}`, columns: MODELS.length },
  { file: 'app_models.png', path: '/models', table: true },
]

// The report fits each figure into the text width (15.5 cm) and at most 0.75 of the text height
// (about 17.8 cm), so a page taller than this many times its width gets shrunk to fit.
const MAX_RATIO = 1.15

function fail(message) {
  console.error(`\n${message}`)
  process.exit(1)
}

/** Waits until the page has its data: the header's API status, the model columns or the table,
 *  and no "Loading..." line left. Throws with the page's own message when it shows an error. */
async function waitForPage(page, shot) {
  await page.waitForFunction(() => {
    const status = document.querySelector('.topbar .status')
    return status && /status-(ok|bad)/.test(status.className)
  })
  const banner = page.locator('.banner')
  if (await banner.count()) {
    throw new Error(`the app cannot reach the API. Start recommend_api.bat in HAN-improve first.\n` +
      `The app says: ${(await banner.innerText()).trim().replace(/\s*Try again$/, '')}`)
  }
  const shows = async () => {
    const alert = page.locator('main [role="alert"]')
    return (await alert.count()) ? (await alert.first().innerText()).trim() : null
  }
  try {
    if (shot.columns) await page.locator('.grid .column').nth(shot.columns - 1).waitFor()
    if (shot.table) await page.locator('main table tbody tr').first().waitFor()
  } catch (error) {
    const message = await shows()
    if (message) throw new Error(`the page shows an error: ${message}`)
    const found = await page.locator('.grid .column').count()
    throw new Error(shot.columns
      ? `expected ${shot.columns} model columns, found ${found}. Does the API serve its 13 default ` +
        `models (recommend_api.bat with no --emb)?`
      : error.message)
  }
  await page.waitForFunction(() => !document.querySelector('[role="status"]'))
  const message = await shows()
  if (message) throw new Error(`the page shows an error: ${message}`)
  await page.evaluate(() => document.fonts.ready)
}

mkdirSync(OUT, { recursive: true })

const launch = process.env.BROWSER_PATH
  ? { executablePath: process.env.BROWSER_PATH }
  : { channel: process.env.BROWSER || 'msedge' }
let browser
try {
  browser = await chromium.launch(launch)
} catch (error) {
  fail(`Could not start the browser (${launch.executablePath || launch.channel}): ` +
    `${error.message.split('\n')[0]}\nSet BROWSER=chrome to use Google Chrome, or BROWSER_PATH to a browser's .exe.`)
}

try {
  // A short window: the app stretches to at least the window's height, so a tall window would add
  // empty space above the footer of a short page. Each photo still takes the whole page.
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: 400 }, deviceScaleFactor: 2, colorScheme: 'light',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(120_000)   // the API loads a model's file on its first query
  for (const shot of SHOTS) {
    const url = APP_URL + shot.path
    try {
      await page.goto(url)
    } catch (error) {
      throw new Error(`nothing answers at ${APP_URL}. Start the UI with "npm run dev" in han-recommend ` +
        `first.\n(${error.message.split('\n')[0]})`)
    }
    try {
      await waitForPage(page, shot)
    } catch (error) {
      throw new Error(`${shot.file}: ${error.message}\nPage: ${url}`)
    }
    if (shot.openLists) {
      await page.locator('main details').evaluateAll(lists => lists.forEach(list => { list.open = true }))
    }
    const file = join(OUT, shot.file)
    await page.screenshot({ path: file, fullPage: true, animations: 'disabled' })
    const height = await page.evaluate(() => document.documentElement.scrollHeight)
    const ratio = height / WIDTH
    console.log(`${file}: ${WIDTH} x ${height} (saved at ${2 * WIDTH} x ${2 * height} pixels), ` +
      `height ${ratio.toFixed(2)} x width`)
    if (ratio > MAX_RATIO) {
      console.log(`  Taller than the report's figure box (${MAX_RATIO} x width), so LaTeX will shrink ` +
        `it to fit. Crop it (the footer, say) to keep it at the full text width.`)
    }
  }
} catch (error) {
  await browser.close()
  fail(`Stopped: ${error.message}`)
}
await browser.close()
console.log('\nDone. Put the three files in the report\'s Images folder (if they are not there already).')
