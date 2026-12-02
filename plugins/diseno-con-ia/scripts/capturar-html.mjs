// node <plugin>/scripts/capturar-html.mjs <archivo.html> [archivo.html...]
// Captura páginas HTML sueltas (direcciones de arte, exploraciones de layout) en escritorio y móvil.
// Guarda <archivo>-desktop.png y <archivo>-mobile.png junto a cada HTML.
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { cargarChromium } from './cargar-playwright.mjs'

const chromium = await cargarChromium()

const archivos = process.argv.slice(2)
if (archivos.length === 0) {
  console.error('Uso: node scripts/capturar-html.mjs <archivo.html> [archivo.html...]')
  process.exit(1)
}

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
]

const browser = await chromium.launch()
try {
  for (const archivo of archivos) {
    const url = pathToFileURL(resolve(archivo)).href
    for (const { name, width, height } of viewports) {
      const page = await browser.newPage({ viewport: { width, height } })
      await page.goto(url, { waitUntil: 'networkidle' })
      await page.waitForTimeout(1500)
      const destino = archivo.replace(/\.html$/, `-${name}.png`)
      await page.screenshot({ path: destino, fullPage: true })
      console.log(`✓ ${destino}`)
      await page.close()
    }
  }
} finally {
  await browser.close()
}
