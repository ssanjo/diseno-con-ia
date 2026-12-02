// npm run guia → guia/guia-diseno.pdf a partir de guia/guia-diseno.html
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  await page.goto(pathToFileURL(resolve('guia/guia-diseno.html')).href, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.pdf({ path: 'guia/guia-diseno.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true })
  console.log('✓ guia/guia-diseno.pdf')
} finally {
  await browser.close()
}
