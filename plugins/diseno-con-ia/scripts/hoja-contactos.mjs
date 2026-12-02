// node <plugin>/scripts/hoja-contactos.mjs <archivo.json>
// Genera una página HTML junto al JSON, con las imágenes enlazadas por ruta relativa.
// Las rutas de imagen pueden ser relativas a la raíz del proyecto o absolutas.
//
// 1) Hoja de contactos de una ronda: marcar "me gusta" / "fuera" y copiar la selección.
//   { "titulo": "Moodboard · ronda 1", "ronda": 1,
//     "candidatas": [ { "id": 1, "nombre": "rauno.me", "url": "https://rauno.me",
//                       "imagen": "design/moodboard/capturas/rauno.me/desktop.png",
//                       "origen": "tuya | nueva", "nota": "por qué está aquí" } ] }
//
// 2) Familias estéticas: elegir una. Toda imagen marcada "me gusta" aparece en alguna
//    familia o en "sin_familia"; una imagen puede estar en varias familias.
//   { "titulo": "Moodboard · familias",
//     "familias": [ { "id": "A", "nombre": "Papel y tinta", "frase": "…",
//                     "paleta": [ { "hex": "#f6f3ee", "papel": "fondo" } ],
//                     "tipografias": ["Instrument Serif"], "palabras": ["editorial"],
//                     "imagenes": [ { "id": 3, "imagen": "design/…/desktop.png", "nombre": "rauno.me" } ] } ],
//     "sin_familia": [ { "id": 9, "imagen": "…", "nombre": "…", "nota": "por qué no encaja" } ] }
//
// 3) Afinar el moodboard elegido: el usuario marca imprescindible / vale / fuera.
//    Las de la familia elegida empiezan en "vale"; las demás empiezan fuera y se pueden añadir.
//    "aviso" es una sugerencia de la IA: nunca cambia el estado por defecto.
//   { "titulo": "Moodboard · afinar familia A", "afinar": true, "recomendado": [8, 12],
//     "imagenes": [ { "id": 3, "imagen": "…", "nombre": "…", "url": "…",
//                     "grupo": "familia | otras", "aviso": "más oscura que el resto" } ] }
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
  :root { --fondo:#161615; --panel:#20201e; --linea:#3a3935; --texto:#f2efe8; --suave:#a8a49b;
          --si:#e8c547; --no:#d0583c; --top:#7fc8a9; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--fondo); color:var(--texto); font:15px/1.5 system-ui, sans-serif; }
  header { padding:28px 32px 8px; }
  h1 { margin:0; font-size:28px; font-weight:600; letter-spacing:-0.01em; }
  header p { margin:6px 0 0; color:var(--suave); max-width:75ch; }
  main { padding:24px 32px 140px; }
  h2.grupo { font-size:18px; margin:28px 0 12px; color:var(--suave); font-weight:600; }
  .rejilla { display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:20px; }
  figure { margin:0; background:var(--panel); border:2px solid transparent; border-radius:6px; overflow:hidden; }
  figure.si { border-color:var(--si); } figure.top { border-color:var(--top); }
  figure.no { opacity:.35; } figure.sin-anadir { opacity:.6; }
  figure img { display:block; width:100%; aspect-ratio:16/10; object-fit:cover; object-position:top; background:#000; }
  figcaption { padding:10px 12px 12px; }
  .cab { display:flex; gap:8px; align-items:baseline; }
  .num { font:600 13px ui-monospace, monospace; color:var(--si); }
  .nombre { font-weight:600; } .nombre a { color:inherit; }
  .origen { margin-left:auto; font:12px ui-monospace, monospace; color:var(--suave); }
  .nota { margin:4px 0 10px; color:var(--suave); font-size:13px; }
  .aviso { margin:4px 0 10px; color:var(--si); font-size:13px; }
  .botones { display:flex; gap:8px; flex-wrap:wrap; }
  button { font:inherit; font-size:13px; padding:6px 12px; border-radius:4px; border:1px solid var(--linea); background:transparent; color:var(--texto); cursor:pointer; }
  button:focus-visible { outline:2px solid var(--si); outline-offset:2px; }
  button[aria-pressed="true"].b-si { background:var(--si); color:#161615; border-color:var(--si); }
  button[aria-pressed="true"].b-top { background:var(--top); color:#161615; border-color:var(--top); }
  button[aria-pressed="true"].b-no { background:var(--no); color:#fff; border-color:var(--no); }
  .barra { position:fixed; inset:auto 0 0 0; background:var(--panel); border-top:1px solid var(--linea); padding:14px 32px; display:flex; gap:14px; align-items:center; }
  .barra textarea { flex:1; min-height:44px; background:var(--fondo); color:var(--texto); border:1px solid var(--linea); border-radius:4px; padding:8px; font:inherit; }
  .barra .copiar { background:var(--si); color:#161615; border-color:var(--si); font-weight:600; padding:10px 18px; }
  .resumen { font:13px ui-monospace, monospace; color:var(--suave); min-width:18ch; }
  .resumen.fuera-rango { color:var(--si); }
  .familia { background:var(--panel); border-radius:8px; padding:24px; margin-bottom:28px; }
  .familia h2 { margin:0; font-size:24px; } .familia h2 span { color:var(--si); margin-right:10px; }
  .frase { color:var(--suave); margin:4px 0 16px; }
  .paleta { display:flex; gap:10px; flex-wrap:wrap; margin-bottom:12px; }
  .muestra { width:92px; } .muestra div { height:56px; border-radius:4px; border:1px solid var(--linea); }
  .muestra small { display:block; font:12px ui-monospace, monospace; color:var(--suave); margin-top:4px; }
  .etiquetas { color:var(--suave); font-size:13px; margin-bottom:16px; }
  .mosaico { display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:10px; }
  .mosaico figure { background:transparent; border:0; }
  .mosaico img { border-radius:4px; }
  .mosaico figcaption { padding:4px 0 0; font-size:12px; color:var(--suave); }
  @media (max-width: 600px) { header, main { padding-left:16px; padding-right:16px; } .barra { flex-wrap:wrap; padding:12px 16px; } }
`

const pagina = (titulo, intro, cuerpo, barra = '', script = '') => `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title><style>${estilos}</style></head><body>
<header><h1>${esc(titulo)}</h1><p>${intro}</p></header>
<main>${cuerpo}</main>${barra}${script ? `<script>${script}</script>` : ''}</body></html>`

const nombreEnlace = (c) =>
  c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.nombre)}</a>` : esc(c.nombre)

// Barra inferior y lógica compartida: cada tarjeta tiene un estado; el texto copiado lo arma `textoCopia`.
const barra = (placeholder) => `
<div class="barra">
  <span class="resumen" aria-live="polite"></span>
  <textarea aria-label="Comentarios" placeholder="${esc(placeholder)}"></textarea>
  <button class="copiar">Copiar selección</button>
</div>`

const logica = (estadosIniciales, resumen, textoCopia) => `
  const estado = ${JSON.stringify(estadosIniciales)}
  const resumenEl = document.querySelector('.resumen')
  const ids = (v) => Object.keys(estado).filter((k) => estado[k] === v)
  const pinta = () => {
    document.querySelectorAll('figure[data-id]').forEach((f) => {
      const v = estado[f.dataset.id]
      f.classList.toggle('si', v === 'si' || v === 'vale' || v === 'anadida')
      f.classList.toggle('top', v === 'top')
      f.classList.toggle('no', v === 'no' || v === 'fuera')
      f.classList.toggle('sin-anadir', f.dataset.grupo === 'otras' && !v)
      f.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(v === b.dataset.voto)))
    })
    ${resumen}
  }
  document.querySelectorAll('figure[data-id]').forEach((f) => {
    f.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      const id = f.dataset.id
      estado[id] = estado[id] === b.dataset.voto ? f.dataset.defecto : b.dataset.voto
      pinta()
    }))
  })
  document.querySelector('.copiar').addEventListener('click', async (e) => {
    const comentarios = document.querySelector('textarea').value.trim() || '—'
    const texto = ${textoCopia}
    try { await navigator.clipboard.writeText(texto); e.target.textContent = 'Copiado' }
    catch { prompt('Copia este texto:', texto) }
    setTimeout(() => (e.target.textContent = 'Copiar selección'), 1500)
  })
  pinta()
`

function hojaContactos() {
  const tarjetas = datos.candidatas
    .map(
      (c) => `
    <figure data-id="${esc(c.id)}" data-defecto="">
      <img src="${esc(ruta(c.imagen))}" alt="Captura de ${esc(c.nombre)}" loading="lazy">
      <figcaption>
        <div class="cab"><span class="num">${esc(c.id)}</span><span class="nombre">${nombreEnlace(c)}</span>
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
  const iniciales = Object.fromEntries(datos.candidatas.map((c) => [String(c.id), '']))
  return pagina(
    datos.titulo,
    'Marca lo que te gusta y lo que sobra. Deja sin marcar lo que te da igual. Al terminar, pulsa «Copiar selección» y pégala en el chat.',
    `<div class="rejilla">${tarjetas}</div>`,
    barra('Comentarios: qué te atrae, qué buscas que no está…'),
    logica(
      iniciales,
      `resumenEl.textContent = ids('si').length + ' me gustan · ' + ids('no').length + ' fuera'`,
      `'Ronda ${esc(datos.ronda ?? '')} · Me gustan: ' + (ids('si').join(', ') || 'ninguna') + ' · Fuera: ' + (ids('no').join(', ') || 'ninguna') + ' · Comentarios: ' + comentarios`,
    ),
  )
}

function mosaico(imagenes = []) {
  return `<div class="mosaico">${imagenes
    .map(
      (i) => `<figure><img src="${esc(ruta(i.imagen))}" alt="${esc(i.nombre ?? '')}" loading="lazy">
      <figcaption>${i.id != null ? `${esc(i.id)} · ` : ''}${esc(i.nombre ?? '')}${i.nota ? ` — ${esc(i.nota)}` : ''}</figcaption></figure>`,
    )
    .join('')}</div>`
}

function familias() {
  const bloques = datos.familias
    .map(
      (f) => `
  <section class="familia">
    <h2><span>${esc(f.id)}</span>${esc(f.nombre)}</h2>
    <p class="frase">${esc(f.frase)} · ${(f.imagenes ?? []).length} imágenes</p>
    <div class="paleta">${(f.paleta ?? [])
      .map((c) => `<div class="muestra"><div style="background:${esc(c.hex)}"></div><small>${esc(c.hex)}<br>${esc(c.papel ?? '')}</small></div>`)
      .join('')}</div>
    <p class="etiquetas">${esc((f.tipografias ?? []).join(' · '))}${f.palabras?.length ? ' — ' + esc(f.palabras.join(', ')) : ''}</p>
    ${mosaico(f.imagenes)}
  </section>`,
    )
    .join('')
  const sueltas = datos.sin_familia?.length
    ? `<section class="familia"><h2><span>—</span>Sin familia</h2>
       <p class="frase">Te gustaron pero no encajan claramente en ninguna familia. No se pierden: podrás añadirlas al afinar.</p>
       ${mosaico(datos.sin_familia)}</section>`
    : ''
  return pagina(
    datos.titulo,
    'Cada familia es una estética coherente sacada de lo que marcaste. Todas tus imágenes están en alguna familia o en «Sin familia». Elige una, o di qué mezclarías.',
    bloques + sueltas,
  )
}

function afinar() {
  const [min, max] = datos.recomendado ?? [8, 12]
  const tarjeta = (c) => {
    const deFamilia = c.grupo !== 'otras'
    const botones = deFamilia
      ? `<button class="b-top" aria-pressed="false" data-voto="top">Imprescindible</button>
         <button class="b-si" aria-pressed="true" data-voto="vale">Vale</button>
         <button class="b-no" aria-pressed="false" data-voto="fuera">Fuera</button>`
      : `<button class="b-si" aria-pressed="false" data-voto="anadida">Añadir</button>
         <button class="b-top" aria-pressed="false" data-voto="top">Añadir como imprescindible</button>`
    return `
    <figure data-id="${esc(c.id)}" data-defecto="${deFamilia ? 'vale' : ''}" data-grupo="${deFamilia ? 'familia' : 'otras'}">
      <img src="${esc(ruta(c.imagen))}" alt="Captura de ${esc(c.nombre)}" loading="lazy">
      <figcaption>
        <div class="cab"><span class="num">${esc(c.id)}</span><span class="nombre">${nombreEnlace(c)}</span></div>
        ${c.aviso ? `<p class="aviso">⚠ Sugerencia: ${esc(c.aviso)}. Sigue dentro salvo que la quites tú.</p>` : ''}
        <div class="botones">${botones}</div>
      </figcaption>
    </figure>`
  }
  const familia = datos.imagenes.filter((c) => c.grupo !== 'otras')
  const otras = datos.imagenes.filter((c) => c.grupo === 'otras')
  const iniciales = Object.fromEntries(datos.imagenes.map((c) => [String(c.id), c.grupo === 'otras' ? '' : 'vale']))
  return pagina(
    datos.titulo,
    `Todas las imágenes de la familia empiezan dentro. Marca las imprescindibles, quita las que sobren y añade, si quieres, alguna de tus otros «me gusta». Lo recomendable son entre ${min} y ${max}, pero decides tú: nada sale si no lo quitas.`,
    `<h2 class="grupo">De la familia elegida</h2><div class="rejilla">${familia.map(tarjeta).join('')}</div>` +
      (otras.length ? `<h2 class="grupo">Tus otros «me gusta» (fuera salvo que los añadas)</h2><div class="rejilla">${otras.map(tarjeta).join('')}</div>` : ''),
    barra('Comentarios: qué define esta estética para ti, qué matizarías…'),
    logica(
      iniciales,
      `const dentro = ids('top').length + ids('vale').length + ids('anadida').length
       const top = ids('top').length
       resumenEl.textContent = 'Tienes ' + dentro + ' · recomendado ${min}-${max} · ' + top + (top === 1 ? ' imprescindible' : ' imprescindibles')
       resumenEl.classList.toggle('fuera-rango', dentro < ${min} || dentro > ${max})`,
      `'Afinar · Imprescindibles: ' + (ids('top').join(', ') || 'ninguna') + ' · Fuera: ' + (ids('fuera').join(', ') || 'ninguna') + ' · Añadidas: ' + (ids('anadida').join(', ') || 'ninguna') + ' · Comentarios: ' + comentarios`,
    ),
  )
}

const html = datos.afinar ? afinar() : datos.familias ? familias() : hojaContactos()
const destino = resolve(archivo).replace(/\.json$/, '.html')
await writeFile(destino, html)
console.log(`✓ ${destino.replaceAll('\\', '/')}`)
