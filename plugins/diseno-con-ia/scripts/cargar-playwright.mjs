// Carga Playwright desde el proyecto donde se trabaja (no desde la carpeta del plugin),
// para que el plugin no tenga dependencias propias.
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

export async function cargarChromium() {
  try {
    const require = createRequire(join(process.cwd(), 'package.json'))
    const ruta = require.resolve('playwright')
    const { chromium } = await import(pathToFileURL(ruta).href)
    return chromium
  } catch {
    console.error(
      'No encuentro Playwright en este proyecto. Instálalo con:\n' +
        '  npm install --save-dev playwright\n' +
        '  npx playwright install chromium',
    )
    process.exit(2)
  }
}
