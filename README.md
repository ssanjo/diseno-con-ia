# diseno-con-ia

Plugin de Claude Code para diseñar una web en ocho fases, con **un agente distinto en cada una** que solo ve lo que necesita. El objetivo es que el resultado no parezca hecho por IA: sin Inter por defecto, sin degradados violeta, sin tres tarjetas en fila.

Una IA que lo hace todo en la misma conversación arrastra cada decisión a la siguiente: el moodboard se parece al código que ya escribió y la crítica perdona lo que ella misma hizo. Aquí cada fase empieza en blanco, los archivos son la única memoria compartida y tú decides en los puntos clave.

📄 **[Guía completa en PDF](guia/guia-diseno.pdf)**: cada fase, qué ve cada agente y cómo hablarle.

## Las ocho fases

| # | Fase | Quién | Qué sale | Decides tú |
|---|---|---|---|---|
| 1 | Brief | Tú y la sesión principal | `design/brief.md` | Apruebas el brief |
| 2 | Referencias | `investigador-referencias` | Capturas y datos medidos de las webs que te gustan | |
| 3 | Moodboard | `curador-moodboard`, por rondas | Hojas de contactos con webs nuevas, 2-3 familias estéticas y el moodboard afinado | Marcas lo que te gusta, eliges familia y decides qué imágenes se quedan |
| 4 | Dirección de arte | `director-arte`, en dos etapas | Fichas de estilo (direcciones o variaciones), la línea fijada y después páginas completas que la aplican | Qué se fija, cuándo pasar a páginas y qué página es la referencia |
| 5 | Sistema | `sistema-diseno` | `tokens.css` y `DESIGN.md` con contraste AA comprobado | |
| — | Contenido real | Tú y la sesión principal | Tu fuente de datos completa, con borradores que apruebas tú | Qué textos y datos se publican |
| 6 | Layouts | 2-4 `director-arte` en paralelo | Una página completa por concepto | Eliges una |
| 7 | Construcción | `constructor-web` | La web en tu stack, sección a sección | |
| 8 | Crítica | `critico-diseno` | Crítica de las capturas, sin ver código ni conversación | Qué cambios aplicar |

El moodboard es un bucle: el curador busca webs nuevas a partir de tus referencias, tú marcas «me gusta» o «fuera» en una hoja de contactos y la siguiente ronda se afina con eso. Cuando tienes suficiente, agrupa lo elegido en familias coherentes, eliges una y la afinas marcando imprescindibles y quitando lo que sobre. La IA nunca quita una imagen que marcaste: solo puede sugerirlo.

En la dirección de arte, lo que vas aceptando se guarda en `design/decisiones.md`: lo **fijo** no lo cambia ningún agente en ninguna fase y el **catálogo** conserva opciones para comparar. Cuando tú decides que ya hay una base, se fija la línea y los prototipos pasan de fichas de estilo a páginas completas.

Antes de los layouts se cierra el **contenido real**. Desde el brief, `design/contenido.md` lista qué tiene que aparecer y qué falta; antes de la fase 6, la sesión redacta borradores a partir de tus archivos, te pregunta lo que solo sabes tú y solo guarda lo que apruebas. Los layouts se diseñan con tus textos de verdad, y nunca se inventa un dato.

Las fases 7 y 8 se repiten hasta que la web te convence. Puedes volver a cualquier fase anterior: cada ronda de propuestas se guarda en su carpeta y la skill te avisa de qué queda desfasado.

## Instalación

En Claude Code, dentro de tu proyecto:

```
/plugin marketplace add ssanjo/diseno-con-ia
/plugin install diseno-con-ia@diseno-con-ia
```

Y para empezar:

```
/diseno-con-ia:diseno
```

La primera vez crea `design/contexto.md` a partir de una [plantilla](plugins/diseno-con-ia/plantillas/contexto.md): quién eres, para qué es la web, qué archivos puede leer el brief y cómo se captura tu web. Ese archivo solo lo lee la fase 1.

### Requisitos
- Node.js 18 o superior.
- Playwright en tu proyecto para las capturas. Si no lo tienes, la skill te pide permiso para instalarlo (`npm install --save-dev playwright` y `npx playwright install chromium`).

### Actualizar
```
/plugin marketplace update diseno-con-ia
```

## Estructura del repo

```
diseno-con-ia/
├── .claude-plugin/marketplace.json   catálogo con este plugin
├── plugins/diseno-con-ia/
│   ├── .claude-plugin/plugin.json    nombre y versión
│   ├── skills/diseno/SKILL.md        el proceso: fases, encargos y vuelta atrás
│   ├── agents/                       los seis agentes
│   ├── scripts/                      capturas, medición de referencias y hoja de contactos
│   └── plantillas/contexto.md
├── guia/                             guía en HTML y PDF
└── scripts/guia-pdf.mjs              regenera el PDF (npm run guia)
```

## Desarrollo

Para probar cambios en otro proyecto sin publicarlos, añade el marketplace desde la carpeta local:

```
/plugin marketplace add ../diseno-con-ia
```

Cuando publiques una versión nueva, sube el número de `version` en `plugins/diseno-con-ia/.claude-plugin/plugin.json`: quien tenga el plugin instalado solo recibe los cambios cuando ese número cambia.

## Ejemplo

Este método nació diseñando mi propio portfolio de estudiante de Ingeniería Informática.

## Licencia

[MIT](LICENSE) · Samuel San José Faulín
