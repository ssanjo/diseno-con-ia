// node <plugin>/scripts/referencias.mjs [--salida <carpeta>] [--rapido] <url> [url...]
// Para cada web guarda en <carpeta>/<dominio>/ (por defecto design/referencias/):
//   desktop.png y mobile.png (primera pantalla), desktop-scroll.png (tras hacer scroll)
//   datos.json con tipografías, tamaños, colores, variables CSS y señales de movimiento.
// --rapido: solo la primera pantalla de escritorio y sus datos (para tandas grandes del moodboard).
// Si ya existe datos.json de una web, no la vuelve a capturar.
// Solo lee la página: no hace clic, no rellena nada, no inicia sesión.
import { access, mkdir, writeFile } from 'node:fs/promises'
import { cargarChromium } from './cargar-playwright.mjs'

const args = process.argv.slice(2)
let salida = 'design/referencias'
let rapido = false
const urls = []
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--salida') salida = args[++i]
  else if (args[i] === '--rapido') rapido = true
  else urls.push(args[i])
}
if (urls.length === 0) {
  console.error('Uso: node referencias.mjs [--salida <carpeta>] [--rapido] <url> [url...]')
  process.exit(1)
}

const chromium = await cargarChromium()

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
]

// Se ejecuta dentro de la página: devuelve lo que se ve, no lo que dice el CSS fuente.
function analizar() {
  const visibles = [...document.querySelectorAll('body *')].filter((el) => {
    const r = el.getBoundingClientRect()
    const s = getComputedStyle(el)
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'
  })

  const contar = (valores) => {
    const mapa = new Map()
    for (const v of valores) if (v) mapa.set(v, (mapa.get(v) ?? 0) + 1)
    return [...mapa.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([valor, usos]) => ({ valor, usos }))
  }

  const conTexto = visibles.filter((el) =>
    [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0),
  )
  const transparente = (c) => c === 'rgba(0, 0, 0, 0)' || c === 'transparent'

  const estilo = (sel) => {
    const el = document.querySelector(sel)
    if (!el) return null
    const s = getComputedStyle(el)
    return {
      texto: el.textContent.trim().slice(0, 80),
      fontFamily: s.fontFamily,
      fontSize: s.fontSize,
      fontWeight: s.fontWeight,
      lineHeight: s.lineHeight,
      letterSpacing: s.letterSpacing,
      color: s.color,
    }
  }

  const variablesRaiz = {}
  for (const hoja of [...document.styleSheets]) {
    let reglas
    try {
      reglas = hoja.cssRules
    } catch {
      continue // hojas de otro origen: no se pueden leer
    }
    for (const r of [...reglas]) {
      if (r.selectorText === ':root' && r.style) {
        for (const prop of [...r.style]) {
          if (prop.startsWith('--') && Object.keys(variablesRaiz).length < 60) {
            variablesRaiz[prop] = r.style.getPropertyValue(prop).trim()
          }
        }
      }
    }
  }

  const fuentesCargadas = [...document.fonts]
    .filter((f) => f.status === 'loaded')
    .map((f) => `${f.family.replaceAll('"', '')} ${f.weight} ${f.style}`)

  return {
    titulo: document.title,
    altoPagina: document.documentElement.scrollHeight,
    fondoBody: getComputedStyle(document.body).backgroundColor,
    h1: estilo('h1'),
    h2: estilo('h2'),
    parrafo: estilo('p'),
    enlace: estilo('a'),
    fuentesCargadas: [...new Set(fuentesCargadas)],
    familiasEnTexto: contar(conTexto.map((el) => getComputedStyle(el).fontFamily)),
    tamanosEnTexto: contar(conTexto.map((el) => getComputedStyle(el).fontSize)),
    coloresTexto: contar(conTexto.map((el) => getComputedStyle(el).color)),
    coloresFondo: contar(
      visibles.map((el) => getComputedStyle(el).backgroundColor).filter((c) => !transparente(c)),
    ),
    radiosBorde: contar(visibles.map((el) => getComputedStyle(el).borderRadius).filter((r) => r !== '0px')),
    variablesRaiz,
    movimiento: {
      elementosConTransicion: visibles.filter((el) => getComputedStyle(el).transitionDuration !== '0s').length,
      elementosConAnimacion: visibles.filter((el) => getComputedStyle(el).animationName !== 'none').length,
      animacionesActivas: document.getAnimations().length,
      canvas: document.querySelectorAll('canvas').length,
      video: document.querySelectorAll('video').length,
      svg: document.querySelectorAll('svg').length,
    },
  }
}

const slug = (url) => new URL(url).hostname.replace(/^www\./, '')
const browser = await chromium.launch()

try {
  for (const url of urls) {
    const dir = `${salida}/${slug(url)}`
    const yaCapturada = await access(`${dir}/datos.json`).then(() => true, () => false)
    if (yaCapturada) {
      console.log(`= ${dir} (ya capturada)`)
      continue
    }
    await mkdir(dir, { recursive: true })
    const datos = { url, fecha: new Date().toISOString().slice(0, 10), vistas: {} }

    for (const { name, width, height } of rapido ? viewports.slice(0, 1) : viewports) {
      const page = await browser.newPage({ viewport: { width, height } })
      try {
        await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {})
        await page.waitForTimeout(2500) // deja terminar las animaciones de entrada
        await page.screenshot({ path: `${dir}/${name}.png` })
        datos.vistas[name] = await page.evaluate(analizar)
        if (name === 'desktop' && !rapido) {
          await page.mouse.wheel(0, height * 1.5)
          await page.waitForTimeout(1500)
          await page.screenshot({ path: `${dir}/${name}-scroll.png` })
        }
        console.log(`✓ ${dir}/${name}.png`)
      } catch (error) {
        datos.vistas[name] = { error: String(error.message ?? error) }
        console.error(`✗ ${url} (${name}): ${error.message ?? error}`)
      } finally {
        await page.close()
      }
    }

    await writeFile(`${dir}/datos.json`, JSON.stringify(datos, null, 2))
    console.log(`✓ ${dir}/datos.json`)
  }
} finally {
  await browser.close()
}
