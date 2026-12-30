// Run `npm run dev` first, then `npm run shoot`
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
mkdirSync('screenshots', { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
await page.goto(process.env.URL ?? 'http://localhost:5173/#snake')
await page.getByRole('button', { name: 'Start game' }).click()
await page.waitForTimeout(800)
await page.screenshot({ path: 'screenshots/snake.png' })
await browser.close()
