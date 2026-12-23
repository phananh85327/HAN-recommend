// scripts/shots.mjs -- takes the four screenshots of the report's Section 4.5 from the running app,
// set up as the text describes them:
//   app_home.png     Hình 4.4: the landing page ("Trang chủ")
//   app_user.png     Hình 4.5: the C++/Windows programmer (customer A29SHMCIJG2NSO) with HAN and
//                    HAN+LMSPS, metapath2vec and metapath2vec+LMSPS at 6 paths (M6 and a1), plus GAT
//                    when the app shows it, 5 products each, with "Các sản phẩm đã nhận xét" opened
//   app_product.png  Hình 4.6: Effective C++ (ASIN 0201924889) with the same models, 5 products
//   app_models.png   Hình 4.7: the Models page ("Mô hình")
//
// First start the API (recommend_api.bat in HAN-improve, port 8000) and the app: npm run dev, or
// npm run dev_lite for the report's version without GAT. Check that http://localhost:5173 says
// "9 mô hình đang phục vụ" (8 with npm run dev_lite). For the landing page's covers
// without internet, run `npm run covers` once beforehand. Then, in another window in this folder:
//   npm run shots -- <folder>    writes the four PNGs to the folder, e.g. the report's Images folder
//
// It drives the Microsoft Edge that comes with Windows (through playwright-core, which downloads no
// browser), in light mode, 1600 px wide (the app's full width) at twice the pixel density, and
// photographs each whole page. Optional settings (in cmd, "set NAME=value" before running it):
//   APP_URL       the app's address (default http://localhost:5173)
//   WIDTH         the page width in CSS pixels (default 1600)
//   BROWSER       msedge (default) or chrome
//   BROWSER_PATH  the full path of another Chromium-based browser (overrides BROWSER)

import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

const APP_URL = (process.env.APP_URL || 'http://localhost:5173').replace(/\/+$/, '')
const WIDTH = Number(process.env.WIDTH || 1600)
if (!process.argv[2]) {
  console.error('Usage: npm run shots -- <folder>   (the folder for the PNGs, e.g. the report\'s Images folder)')
  process.exit(1)
}
const OUT = resolve(process.argv[2])

// The models of Hình 4.5 and 4.6 (the API's names for the result files) and the list length. GAT is
// left out when the app does not show it (npm run dev_lite, the report's version without GAT).
const WANTED = ['han_amazon_lp_manual_6_s1', 'han_amazon_lp_v3_f6_a1_s1', 'm2v_amazon_lp_manual_6_s1',
  'm2v_amazon_lp_v3_f6_a1_s1', 'gat_union_s1']

/** The four screenshots; `shown` holds the names of the models that the app shows. */
function shots(shown) {
  const models = WANTED.filter(name => name !== 'gat_union_s1' || shown.has(name))
  const view = `size=custom&models=${models.join(',')}&k=5`
  return [
    { file: 'app_home.png', path: '/', landing: true },
    { file: 'app_user.png', path: `/users/A29SHMCIJG2NSO?${view}`, columns: models.length, openLists: true },
    { file: 'app_product.png', path: `/products/0201924889?${view}`, columns: models.length },
    { file: 'app_models.png', path: '/models', table: true },
  ]
}

// The report fits each figure into the text width (15.5 cm) and at most 0.75 of the text height
// (about 17.8 cm), so a page taller than this many times its width gets shrunk to fit.
const MAX_RATIO = 1.15

function fail(message) {
  console.error(`\n${message}`)
  process.exit(1)
}

/** Waits until the page has its data: the header's API status, then the model columns, the table or
 *  the landing page's counts and covers, and no "Đang tải…" line left. Throws with the page's own
 *  message when it shows an error. The checks use the app's structure, not its words. */
async function waitForPage(page, shot) {
  await page.waitForFunction(() => {
    const status = document.querySelector('.topbar .status')
    return status && /status-(ok|bad)/.test(status.className)
  })
  const banner = page.locator('.banner')
  if (await banner.count()) {
    throw new Error(`the app cannot reach the API. Start recommend_api.bat in HAN-improve first.\n` +
      `The app says: ${(await banner.innerText()).trim().replace(/\s*Thử lại$/, '')}`)
  }
  const shows = async () => {
    const alert = page.locator('main [role="alert"]')
    return (await alert.count()) ? (await alert.first().innerText()).trim() : null
  }
  try {
    if (shot.columns) await page.locator('.grid .column').nth(shot.columns - 1).waitFor()
    if (shot.table) await page.locator('main table tbody tr').first().waitFor()
    if (shot.landing) await page.locator('main .stats').waitFor()
  } catch (error) {
    const message = await shows()
    if (message) throw new Error(`the page shows an error: ${message}`)
    const found = await page.locator('.grid .column').count()
    throw new Error(shot.columns
      ? `expected ${shot.columns} model columns, found ${found}. Does the API serve its default ` +
        `models (recommend_api.bat with no --emb)?`
      : error.message)
  }
  await page.waitForFunction(() => !document.querySelector('[role="status"]'))
  const message = await shows()
  if (message) throw new Error(`the page shows an error: ${message}`)
  if (shot.landing) {
    // each cover has loaded, or failed over to the next source or to a tile in the group's colour
    await page.waitForLoadState('networkidle')
    await page.waitForFunction(() => [...document.querySelectorAll('img.cover')].every(img => img.complete))
  }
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
    viewport: { width: WIDTH, height: 400 }, deviceScaleFactor: 2, colorScheme: 'light', locale: 'vi-VN',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(120_000)   // the API loads a model's file on its first query
  /** Opens the page of a screenshot and waits until it has its data. */
  const open = async shot => {
    const url = APP_URL + shot.path
    try {
      await page.goto(url)
    } catch (error) {
      throw new Error(`nothing answers at ${APP_URL}. Start the app with "npm run dev" in han-recommend ` +
        `first.\n(${error.message.split('\n')[0]})`)
    }
    try {
      await waitForPage(page, shot)
    } catch (error) {
      throw new Error(`${shot.file}: ${error.message}\nPage: ${url}`)
    }
  }
  // the Models page lists what the app shows
  await open({ file: 'the list of models', path: '/models', table: true })
  const shown = new Set(await page.locator('main table tbody td:first-child').allInnerTexts())
  for (const shot of shots(shown)) {
    await open(shot)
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
      console.log(`  Taller than the report's figure box (${MAX_RATIO} x width), so LaTeX would shrink ` +
        `it to fit. Crop it (the footer, say) to keep it at the full text width.`)
    }
  }
} catch (error) {
  await browser.close()
  fail(`Stopped: ${error.message}`)
}
await browser.close()
console.log('\nDone. These are Hình 4.4-4.7 of the report; it reads them from its Images folder.')
