// node <plugin>/scripts/hoja-contactos.mjs <archivo.json>
// Genera una página HTML junto al JSON, con las imágenes enlazadas por ruta relativa.
//
// Hoja de contactos (para marcar "me gusta" / "fuera" y copiar la selección):
//   { "titulo": "Moodboard · ronda 1", "ronda": 1,
//     "candidatas": [ { "id": 1, "nombre": "rauno.me", "url": "https://rauno.me",
//                       "imagen": "design/moodboard/capturas/rauno.me/desktop.png",
//                       "origen": "tuya | nueva", "nota": "por qué está aquí" } ] }
//
// Familias estéticas (para elegir una):
//   { "titulo": "Moodboard · familias",
//     "familias": [ { "id": "A", "nombre": "Papel y tinta", "frase": "…",
//                     "paleta": [ { "hex": "#f6f3ee", "papel": "fondo" } ],
//                     "tipografias": ["Instrument Serif", "IBM Plex Sans"],
//                     "palabras": ["editorial", "sobrio"],
//                     "imagenes": [ { "imagen": "design/…/desktop.png", "nombre": "rauno.me" } ] } ] }
//
// Las rutas de imagen pueden ser relativas a la raíz del proyecto o absolutas.
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, relative, resolve } from 'node:path'

const archivo = process.argv[2]
if (!archivo) {
  console.error('Uso: node hoja-contactos.mjs <archivo.json>')
  process.exit(1)
}

// Quita el BOM que añaden algunos editores y PowerShell en Windows
const datos = JSON.parse((await readFile(archivo, 'utf8')).replace(/^﻿/, ''))
const carpeta = dirname(resolve(archivo))
const ruta = (img) => relative(carpeta, resolve(img)).replaceAll('\\', '/')
const esc = (s = '') =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

const estilos = `
  :root { --fondo:#161615; --panel:#20201e; --linea:#3a3935; --texto:#f2efe8; --suave:#a8a49b; --si:#e8c547; --no:#d0583c; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--fondo); color:var(--texto); font:15px/1.5 system-ui, sans-serif; }
  header { padding:28px 32px 8px; }
  h1 { margin:0; font-size:28px; font-weight:600; letter-spacing:-0.01em; }
  header p { margin:6px 0 0; color:var(--suave); max-width:70ch; }
  main { padding:24px 32px 140px; }
  .rejilla { display:grid; grid-template-columns:repeat(auto-fill, minmax(320px, 1fr)); gap:20px; }
  figure { margin:0; background:var(--panel); border:2px solid transparent; border-radius:6px; overflow:hidden; }
  figure.si { border-color:var(--si); } figure.no { opacity:.35; }
  figure img { display:block; width:100%; aspect-ratio:16/10; object-fit:cover; object-position:top; background:#000; }
  figcaption { padding:10px 12px 12px; }
  .cab { display:flex; gap:8px; align-items:baseline; }
  .num { font:600 13px ui-monospace, monospace; color:var(--si); }
  .nombre { font-weight:600; } .nombre a { color:inherit; }
  .origen { margin-left:auto; font:12px ui-monospace, monospace; color:var(--suave); }
  .nota { margin:4px 0 10px; color:var(--suave); font-size:13px; }
  .botones { display:flex; gap:8px; }
  button { font:inherit; font-size:13px; padding:6px 12px; border-radius:4px; border:1px solid var(--linea); background:transparent; color:var(--texto); cursor:pointer; }
  button:focus-visible { outline:2px solid var(--si); outline-offset:2px; }
  button[aria-pressed="true"].b-si { background:var(--si); color:#161615; border-color:var(--si); }
  button[aria-pressed="true"].b-no { background:var(--no); color:#fff; border-color:var(--no); }
  .barra { position:fixed; inset:auto 0 0 0; background:var(--panel); border-top:1px solid var(--linea); padding:14px 32px; display:flex; gap:14px; align-items:center; }
  .barra textarea { flex:1; min-height:44px; background:var(--fondo); color:var(--texto); border:1px solid var(--linea); border-radius:4px; padding:8px; font:inherit; }
  .barra .copiar { background:var(--si); color:#161615; border-color:var(--si); font-weight:600; padding:10px 18px; }
  .resumen { font:13px ui-monospace, monospace; color:var(--suave); min-width:16ch; }
  .familia { background:var(--panel); border-radius:8px; padding:24px; margin-bottom:28px; }
  .familia h2 { margin:0; font-size:24px; } .familia h2 span { color:var(--si); margin-right:10px; }
  .frase { color:var(--suave); margin:4px 0 16px; }
  .paleta { display:flex; gap:10px; flex-wrap:wrap; margin-bottom:12px; }
  .muestra { width:92px; } .muestra div { height:56px; border-radius:4px; border:1px solid var(--linea); }
  .muestra small { display:block; font:12px ui-monospace, monospace; color:var(--suave); margin-top:4px; }
  .etiquetas { color:var(--suave); font-size:13px; margin-bottom:16px; }
  .mosaico { display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:10px; }
  .mosaico img { width:100%; aspect-ratio:16/10; object-fit:cover; object-position:top; border-radius:4px; display:block; }
  @media (max-width: 600px) { header, main { padding-left:16px; padding-right:16px; } .barra { flex-wrap:wrap; padding:12px 16px; } }
`

function hojaContactos() {
  const tarjetas = datos.candidatas
    .map(
      (c) => `
    <figure data-id="${esc(c.id)}">
      <img src="${esc(ruta(c.imagen))}" alt="Captura de ${esc(c.nombre)}" loading="lazy">
      <figcaption>
        <div class="cab"><span class="num">${esc(c.id)}</span>
          <span class="nombre">${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.nombre)}</a>` : esc(c.nombre)}</span>
          <span class="origen">${esc(c.origen ?? '')}</span></div>
        ${c.nota ? `<p class="nota">${esc(c.nota)}</p>` : ''}
        <div class="botones">
          <button class="b-si" aria-pressed="false" data-voto="si">Me gusta</button>
          <button class="b-no" aria-pressed="false" data-voto="no">Fuera</button>
        </div>
      </figcaption>
    </figure>`,
    )
    .join('')

  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(datos.titulo)}</title><style>${estilos}</style></head><body>
<header><h1>${esc(datos.titulo)}</h1>
<p>Marca lo que te gusta y lo que sobra. Deja sin marcar lo que te da igual. Al terminar, pulsa «Copiar selección» y pégala en el chat.</p></header>
<main><div class="rejilla">${tarjetas}</div></main>
<div class="barra">
  <span class="resumen" aria-live="polite">0 me gustan · 0 fuera</span>
  <textarea aria-label="Comentarios" placeholder="Comentarios: qué te atrae, qué buscas que no está…"></textarea>
  <button class="copiar">Copiar selección</button>
</div>
<script>
  const votos = {}
  const resumen = document.querySelector('.resumen')
  const pinta = () => {
    const si = Object.keys(votos).filter((k) => votos[k] === 'si')
    const no = Object.keys(votos).filter((k) => votos[k] === 'no')
    resumen.textContent = si.length + ' me gustan · ' + no.length + ' fuera'
    return { si, no }
  }
  document.querySelectorAll('figure').forEach((f) => {
    f.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      const id = f.dataset.id, v = b.dataset.voto
      votos[id] = votos[id] === v ? undefined : v
      f.classList.toggle('si', votos[id] === 'si'); f.classList.toggle('no', votos[id] === 'no')
      f.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(votos[id] === x.dataset.voto)))
      pinta()
    }))
  })
  document.querySelector('.copiar').addEventListener('click', async (e) => {
    const { si, no } = pinta()
    const texto = 'Ronda ${esc(datos.ronda ?? '')} · Me gustan: ' + (si.join(', ') || 'ninguna') +
      ' · Fuera: ' + (no.join(', ') || 'ninguna') +
      ' · Comentarios: ' + (document.querySelector('textarea').value.trim() || '—')
    try { await navigator.clipboard.writeText(texto); e.target.textContent = 'Copiado' }
    catch { prompt('Copia este texto:', texto) }
    setTimeout(() => (e.target.textContent = 'Copiar selección'), 1500)
  })
</script></body></html>`
}

function familias() {
  const bloques = datos.familias
    .map(
      (f) => `
  <section class="familia">
    <h2><span>${esc(f.id)}</span>${esc(f.nombre)}</h2>
    <p class="frase">${esc(f.frase)}</p>
    <div class="paleta">${(f.paleta ?? [])
      .map((c) => `<div class="muestra"><div style="background:${esc(c.hex)}"></div><small>${esc(c.hex)}<br>${esc(c.papel ?? '')}</small></div>`)
      .join('')}</div>
    <p class="etiquetas">${esc((f.tipografias ?? []).join(' · '))}${f.palabras?.length ? ' — ' + esc(f.palabras.join(', ')) : ''}</p>
    <div class="mosaico">${(f.imagenes ?? [])
      .map((i) => `<img src="${esc(ruta(i.imagen))}" alt="${esc(i.nombre ?? '')}" loading="lazy">`)
      .join('')}</div>
  </section>`,
    )
    .join('')

  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(datos.titulo)}</title><style>${estilos}</style></head><body>
<header><h1>${esc(datos.titulo)}</h1>
<p>Cada familia es una estética coherente sacada de lo que marcaste. Elige una, o di qué mezclarías.</p></header>
<main>${bloques}</main></body></html>`
}

const html = datos.familias ? familias() : hojaContactos()
const destino = resolve(archivo).replace(/\.json$/, '.html')
await writeFile(destino, html)
console.log(`✓ ${relative(process.cwd(), destino).replaceAll('\\', '/')}`)
