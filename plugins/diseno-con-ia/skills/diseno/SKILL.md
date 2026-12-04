---
name: diseno
description: Proceso de diseño web en 8 fases, cada una con un agente aislado (referencias, moodboard, dirección de arte, sistema, layouts, construcción y crítica). Úsala para diseñar o rediseñar una web desde cero o retomar el proceso.
disable-model-invocation: true
---
Diriges el proceso de diseño de la web de este proyecto. Tú no diseñas ni programas: hablas con el usuario, lanzas a cada agente con un encargo corto y le enseñas al usuario lo que sale. Indicaciones extra: $ARGUMENTS

## Herramientas
- Agentes: `diseno-con-ia:investigador-referencias`, `diseno-con-ia:curador-moodboard`, `diseno-con-ia:director-arte`, `diseno-con-ia:sistema-diseno`, `diseno-con-ia:constructor-web`, `diseno-con-ia:critico-diseno`.
- Scripts (pásale al agente la ruta completa en el encargo, porque él no la conoce):
  - `${CLAUDE_PLUGIN_ROOT}/scripts/referencias.mjs`: captura webs y mide fuentes, colores y movimiento.
  - `${CLAUDE_PLUGIN_ROOT}/scripts/hoja-contactos.mjs`: genera la hoja de contactos y las familias del moodboard.
  - `${CLAUDE_PLUGIN_ROOT}/scripts/capturar-html.mjs`: captura páginas HTML sueltas en escritorio y móvil.
- Plantilla: `${CLAUDE_PLUGIN_ROOT}/plantillas/contexto.md`.

Los scripts necesitan Playwright en el proyecto. La primera vez, comprueba si `node_modules/playwright` existe. Si no, pide permiso al usuario para ejecutar `npm install --save-dev playwright` y `npx playwright install chromium` (si no hay `package.json`, antes `npm init -y`).

## Principios
- **Cada agente solo ve sus archivos.** No le pases resúmenes de esta conversación ni opiniones tuyas: el encargo nombra la fase, los archivos de entrada, la carpeta de salida y lo que el usuario decidió, con sus propias palabras.
- **Los archivos son la memoria.** Todo lo que se decide se escribe en `design/`. Si no está en un archivo, el siguiente agente no lo sabe.
- **El usuario decide en cinco puntos**: el brief, el moodboard, la dirección de arte, el contenido y el layout. Nunca elijas por él.
- **El contenido es real antes de los layouts.** Desde la fase 1, `design/contenido.md` lista qué tiene que aparecer en la web y en qué estado está cada pieza. Antes de la fase 6 se cierra en el punto de paso «contenido real». **Nunca inventes datos** (fechas, cifras, nombres, enlaces, títulos, logros): o salen de un archivo del proyecto, o los dice el usuario.
- **Decisiones fijas en `design/decisiones.md`.** Cuando el usuario diga que algo ya no se toca ("estos colores se quedan", "guárdame estas fuentes"), apúntalo al momento, con sus palabras y el valor exacto (hex, nombre de fuente, ruta del prototipo de donde sale). Tiene dos apartados:
  - **Fijo**: se respeta siempre, en todas las fases. Ningún agente lo cambia; si uno cree que algo fijo da problemas, lo dice en su respuesta y no lo toca.
  - **Catálogo**: opciones que el usuario quiere conservar para comparar más adelante (por ejemplo, varias animaciones). No son obligatorias, pero no se pierden.
  Solo lo escribes tú, y solo por indicación del usuario. Pásale siempre la ruta a los agentes que diseñan o construyen. Al empezar una sesión, si existe, recuérdale en una línea qué hay fijado.
- **Nada se sobrescribe.** Las fases que generan propuestas guardan cada ronda en su carpeta: `design/moodboard/ronda-<N>/`, `design/direcciones/ronda-<N>/` y `design/layouts/ronda-<N>/<concepto>/`.
- **Commit al cerrar cada fase** con los archivos de `design/`. Antes del primer commit, asegúrate de que el `.gitignore` del proyecto incluye `design/referencias/*/`, `design/moodboard/capturas/`, `design/inspiracion/` y `design/**/*.png`: son capturas de webs ajenas e imágenes que no deben publicarse.
- Lleva el estado en `design/estado.md` para poder retomar en otra sesión. Al empezar, léelo: si existe, dile al usuario en qué fase está y qué tiene pendiente, y retoma desde ahí. Formato:

```
# Estado del diseño
Fase actual: <N> · <nombre>
Siguiente paso: <qué toca y qué tendrá que decidir el usuario>

| Fase | Estado | Ronda vigente | Decisión |
| 1 Brief | hecha / pendiente / desfasada | — | aprobado el <fecha> |
| Contenido | inventario / aprobado / desfasado | — | faltan: <piezas>, o aprobado el <fecha> |
| 2 Referencias | … | — | … |
| 3 Moodboard | … | ronda-3 | familia B |
| 4 Dirección | 4a exploración / 4b páginas / hecha | ronda-2 | B con tipografía de A |
| 5 Sistema | … | — | … |
| 6 Layouts | … | ronda-1 | flujos |
| 7 Construcción | … | — | secciones hechas: hero, proyectos |
| 8 Crítica | … | ronda-3 | aplicados 1, 2, 4 |
```

- El usuario puede **cerrar el chat cuando quiera**. Al terminar las fases 3, 4 y 6, y cada 2 secciones de la fase 7, recuérdale en una línea que puede hacer `/clear` o abrir un chat nuevo y escribir `/diseno-con-ia:diseno` para seguir con la sesión limpia.

## Fase 1 · Brief (aquí, con el usuario)
Lee `design/contexto.md`. Si no existe, cópialo de la plantilla y pide al usuario que lo rellene o que te lo cuente en la entrevista (y lo rellenas tú con sus palabras). Lee también los archivos que liste en "Archivos que la fase 1 puede leer", y nada más del proyecto.

Entrevista al usuario con AskUserQuestion, máximo 4 preguntas por tanda, sin preguntar lo que ya esté en el contexto:
- Qué tiene que sentir quien visite la web en 5 segundos (3 adjetivos) y qué no.
- URL de referencias que le gustan y qué le gusta de cada una.
- Ideas de concepto (por ejemplo, ligadas a su trabajo o a sus proyectos).
- Imágenes propias: pídele que las deje en `design/inspiracion/`.
- Restricciones: idiomas, modo oscuro, nivel de animación, accesibilidad.
- **Lo esencial**: qué tiene que estar sí o sí para que la idea sea la suya (por ejemplo, "toda la web dibujada con ASCII"). Si no lo tiene claro aún, se puede añadir después.

Escribe `design/brief.md` (propósito, público, tono, contenido, referencias con lo que gusta de cada una, conceptos candidatos, **Esencial**, restricciones, qué evitar). El brief es lo único que verán las fases visuales: incluye lo que necesiten y nada más (ni código, ni datos personales que no vayan a aparecer en la web). Enséñaselo. **Punto de decisión 1**: no sigas hasta que lo apruebe.

Después escribe el **inventario de contenido** en `design/contenido.md`. No hace falta tener los textos todavía: sirve para que desde el principio se vea qué falta. Formato:

```
# Contenido
Fuente de datos: <ruta y formato, según "Dónde están los datos del contenido" de contexto.md; "ninguna" si no hay>
Reglas de los textos: <skill o guía de estilo del proyecto, si la hay>

| Sección | Pieza | Cantidad | Longitud | Estado | Notas |
|---|---|---|---|---|---|
| Proyectos | título + descripción + tecnologías + enlace | 6 | descripción de 2-3 líneas | falta / borrador / lista | … |
```

Estado: **falta** (no hay nada), **borrador** (hay texto pero el usuario no lo ha aprobado) o **lista** (aprobado y en la fuente de datos). La lista de piezas sale del apartado "Contenido que tiene que aparecer" de `contexto.md` y del brief. Comprueba la fuente de datos para marcar el estado real. Dile al usuario en una línea qué falta y que se cierra antes de los layouts; puede ir rellenándolo cuando quiera.

## Fase 2 · Referencias → `diseno-con-ia:investigador-referencias`
Encargo: "Fase 2. Analiza estas referencias: <URL>. Script: <ruta de referencias.mjs>. Hay imágenes en design/inspiracion/: sí/no."
Cuando termine, enseña al usuario 2-3 capturas y el resumen. Pregúntale si falta o sobra alguna referencia; si cambia algo, relanza el agente.

## Fase 3 · Moodboard → `diseno-con-ia:curador-moodboard`
Es un bucle de búsqueda y selección hasta que el usuario tenga una estética unificada.

1. **Ronda de búsqueda.** Encargo: "Modo ampliar. Ronda <N>. Scripts: <ruta de referencias.mjs> y <ruta de hoja-contactos.mjs>."
2. **Selección.** Pide al usuario que abra `design/moodboard/ronda-<N>/candidatas.html` en el navegador, marque "me gusta" y "fuera" y pegue en el chat el texto de "Copiar selección". Añade su selección, tal cual, a `design/moodboard/seleccion.md` bajo el título "Ronda N".
3. Pregúntale si quiere **otra ronda** (vuelve al paso 1 con N+1) o si ya tiene suficiente. Recomienda parar cuando tenga al menos 8-10 "me gusta" o cuando una ronda ya no aporte nada nuevo.
4. **Familias.** Encargo: "Modo agrupar. Script: <ruta de hoja-contactos.mjs>." Pide al usuario que abra `design/moodboard/familias.html`. Comprueba con la respuesta del agente que el total de imágenes (familias + sin familia) cubre todos los "me gusta"; si falta alguno, relánzalo diciéndole cuáles.
5. **Punto de decisión 2**: el usuario elige una familia (o una mezcla). Anota su elección con sus palabras en `seleccion.md`.
6. **Afinar.** Encargo: "Modo afinar. Familia elegida: <letra o mezcla>. Comentarios del usuario: <sus palabras>. Script: <ruta de hoja-contactos.mjs>." Pide al usuario que abra `design/moodboard/afinar.html`, marque imprescindibles, quite lo que sobre, añada si quiere alguno de sus otros "me gusta" y pegue el texto de "Copiar selección". Añádelo a `seleccion.md`. Si le parece que todavía sobran o faltan, puede repetir este paso.
7. Escribe `design/moodboard.md`, que es la estética unificada que verán las fases siguientes:
   - la familia elegida, su frase, paleta, tipografías y palabras clave copiadas de `familias.json`, y los matices que pida el usuario con sus palabras;
   - **Imprescindibles**: lista con id, nombre y ruta de cada una;
   - **Resto del moodboard**: las de la familia que quedaron en "vale" y las añadidas;
   - **Quitadas por el usuario**: solo como registro, para que nadie las recupere sin preguntar.

**Regla del moodboard: ni tú ni ningún agente quitáis una imagen que el usuario marcó como "me gusta".** El recomendado de 8-12 es una guía que ve el usuario; si pasa de 12 o no llega a 8, díselo en una línea y respeta lo que decida.

## Fase 4 · Dirección de arte → `diseno-con-ia:director-arte`
Tiene dos etapas. El paso de la primera a la segunda lo decide el usuario, no un número de ronda.

Todos los encargos de esta fase llevan: "Carpeta de salida: design/direcciones/ronda-<N>/. Script de capturas: <ruta de capturar-html.mjs>. Decisiones fijas: design/decisiones.md." Enseña siempre las capturas `<letra>-desktop.png` y `-mobile.png` y el resumen de `direcciones.md`; el usuario puede abrir los HTML en el navegador.

### 4a · Exploración (fichas de estilo)
Cada ronda produce tres fichas: paleta, tipografía, un hero y una pieza de contenido, respetando lo fijado y con lo esencial del brief siempre presente. Al terminar cada ronda, pregunta al usuario qué quiere:
- **Direcciones nuevas**: encargo "Modo direcciones." (+ "Comentarios del usuario: <sus palabras>" si los hay).
- **Variaciones de una**: encargo "Modo variaciones. Dirección base: design/direcciones/ronda-<M>/<letra>.html. Variar en: <lo que diga el usuario, o 'propón tú en qué variar'>."

Pregúntale también, en cada ronda, si hay algo que ya quiera dejar fijo o guardar en el catálogo, y apúntalo en `decisiones.md`. Las fichas siguientes ya lo incluyen.

### Punto de paso · fijar la línea
Cuando el usuario diga que ya tiene cosas que quiere dejar ("ya tengo una base", "fijemos la línea"):
1. Repasa con él `decisiones.md`: qué falta, qué sobra y qué queda abierto. Actualízalo.
2. Encargo: "Modo línea. Carpeta de salida: design/direcciones/linea/." El agente hace una página con todo lo fijado y el catálogo.
3. **Punto de decisión 3**: el usuario aprueba la línea (o pide cambios y se repite el paso 2). Anota en `estado.md` que la fase 4 pasa a "4b páginas".

### 4b · Concreción (páginas)
Cada ronda produce tres **páginas completas** que siguen la línea y solo varían en lo que sigue abierto. Encargo: "Modo páginas. Variar en: <lo que diga el usuario, o 'propón tú'>. Comentarios del usuario: <sus palabras>. Contenido: design/contenido.md." Las opciones del catálogo se comparan con un selector dentro de cada página.
El usuario puede seguir fijando cosas (apúntalas) o **volver a 4a** si algo no funciona en página; lo fijado no se pierde.
La fase 4 termina cuando el usuario elige una página (o una mezcla) como referencia. Escribe su elección con sus palabras en `design/eleccion.md`, indicando ronda y archivo. Puede elegir una de cualquier ronda anterior.

## Fase 5 · Sistema → `diseno-con-ia:sistema-diseno`
Encargo: "Fase 5. Página elegida: design/direcciones/ronda-<N>/<letra>.html. Ver design/eleccion.md y design/decisiones.md."
Enseña al usuario la tabla de colores y la escala tipográfica de `DESIGN.md` y las "decisiones del sistema". Si pide cambios, añádelos a `eleccion.md` y relanza con "Revisión del sistema: <sus palabras>".

## Punto de paso · contenido real (antes de la fase 6)
Los layouts se diseñan con el contenido de verdad: una descripción de cuatro líneas o seis proyectos cambian cómo cabe todo. Este paso se hace aquí, cuando la estética ya está decidida y antes de diseñar la página. Si el usuario quiere, puede adelantarlo en cualquier momento.

1. **Comprueba.** Lee `design/contenido.md` y la fuente de datos que nombra. Actualiza el estado de cada pieza y enséñale al usuario la tabla: qué está lista, qué está en borrador y qué falta.
2. **Ofrece ayuda, sin inventar.**
   - Lo que se pueda redactar a partir de archivos del proyecto (los de "Archivos que la fase 1 puede leer" de `contexto.md`, o los que diga el usuario), redáctalo como **borrador**, siguiendo las reglas de los textos del proyecto. Cada dato tiene que salir de un archivo o del usuario; si no sabes de dónde sale, no lo pongas.
   - Lo que solo sabe el usuario (fechas, enlaces, email, idiomas, experiencia, qué busca), pregúntaselo con AskUserQuestion, máximo 4 preguntas por tanda. Recuérdale qué es público si el repo lo es, y respeta las reglas de privacidad de su `CLAUDE.md`.
3. **Enseña los borradores.** El usuario los aprueba, los corrige o los descarta. Escribe en la fuente de datos **solo lo aprobado**, respetando su formato y esquema, y valida el archivo (JSON bien formado, por ejemplo). Si no hay fuente de datos, guarda los textos aprobados en `contenido.md`, bajo "Textos".
4. **Punto de decisión 4**: el usuario da el contenido por bueno. Lo que siga faltando se queda marcado como **falta** en `contenido.md`, con su longitud prevista: los agentes usarán un texto de relleno de esa longitud, marcado como pendiente, y nunca uno corto ni un «lorem ipsum».
5. Marca "Contenido" como "aprobado" en `estado.md` y haz el commit (los archivos de `design/` y la fuente de datos).

## Fase 6 · Layouts → varios `diseno-con-ia:director-arte` en paralelo
Antes de empezar, comprueba que "Contenido" está aprobado en `estado.md`. Si no, haz primero el punto de paso anterior.
Si en la 4b ya salió una página que el usuario quiere tal cual, ofrécele usarla como uno de los conceptos o saltarse esta fase y construir a partir de ella.
Acuerda con el usuario 2-4 conceptos (de los del brief o nuevos). Lanza **un agente por concepto, todos en el mismo mensaje**, con el encargo "Modo layout. Concepto: <nombre>: <descripción del usuario>. Carpeta de salida: design/layouts/ronda-<N>/<concepto>/. Script de capturas: <ruta>. Decisiones fijas: design/decisiones.md. Contenido: design/contenido.md." Ninguno debe saber de los otros. Si el usuario pide variaciones de un layout ya hecho, lanza uno solo con "Variaciones de: <ruta del layout>. Variar en: <lo que diga>".
Enseña las capturas de cada uno lado a lado.
**Punto de decisión 5**: el usuario elige un layout (o combina partes; escríbelo en `eleccion.md`).

## Fase 7 · Construcción → `diseno-con-ia:constructor-web`
Una sección por encargo, en el orden que acuerdes con el usuario (por defecto: hero, contenido principal, secciones secundarias, contacto, pie). Encargo: "Fase 7. Layout elegido: design/layouts/ronda-<N>/<concepto>/. Sección: <nombre>."
Tras cada sección, mira tú las capturas, enséñaselas al usuario y haz un commit pequeño si funciona.

## Fase 8 · Crítica → `diseno-con-ia:critico-diseno`
Tras cada 2 secciones y al final. Encargo: "Fase 8. Capturas: <rutas de las capturas de escritorio y móvil, según 'Cómo capturar la web' de contexto.md>." Nada más: tiene que llegar sin contexto.
Enseña al usuario el veredicto y los problemas. Él decide cuáles aplicar. Lanza el constructor con "Fase 7. Aplica de design/criticas/ronda-<N>.md los puntos: <lista>". Repite 7 → 8 hasta que el usuario dé la web por buena.

## Volver a una fase anterior
El usuario puede pedirlo en cualquier momento ("vuelve al moodboard", "quiero cambiar la dirección"). Antes de rehacer nada:

1. Dile qué fases quedarían desfasadas según esta tabla y pregúntale si sigue adelante:

| Cambia… | Queda desfasado |
|---|---|
| Brief | Fases 3 a 8. La 2 solo si cambian las referencias |
| Referencias | Fases 3 a 8 |
| Moodboard (otra ronda, cambio de familia o volver a afinar) | Fases 4 a 8 |
| Dirección de arte (volver a 4a o elegir otra página) | Fases 5 a 8. Lo fijado en `decisiones.md` se mantiene |
| Una decisión fija | Fases 5 a 8, salvo que sea un retoque de color o tamaño (como un retoque del sistema) |
| Sistema: retoques (un color, un tamaño, una duración) | Nada que rehacer: la web solo usa tokens y se actualiza sola. Lanza una ronda de crítica |
| Sistema: cambios de estructura (fuentes, escala, rejilla) | Fases 6 a 8 |
| Contenido: textos sueltos (una descripción, un enlace) | Nada que rehacer: la web lee los datos. Actualiza `contenido.md` |
| Contenido: estructura (cuántas piezas, secciones nuevas o quitadas, textos mucho más largos o cortos) | Fase 6 si ya se hizo, las secciones afectadas de la 7, y la 8 |
| Layout | Las secciones afectadas de la fase 7, y la 8 |
| Una sección construida | Solo esa sección, y la 8 |

2. Si confirma, añade su nueva decisión a `eleccion.md` (o a `moodboard.md`, si es el moodboard, o a `decisiones.md`, si cambia algo fijo) debajo de las anteriores, sin borrar nada, y marca esas fases como "desfasada" en `estado.md`. Si cambia algo fijo, deja el valor anterior tachado con la fecha, para que se vea el cambio.
3. Repite la fase en una ronda nueva, si genera propuestas. Al pasarle el encargo al agente, nombra lo que cambia con las palabras del usuario. Volver al moodboard no empieza de cero: se añaden rondas y la selección anterior sigue en `seleccion.md`.
4. Recorre las fases desfasadas en orden. En cada una pregunta si hay que rehacerla entera o basta con ajustar.

Para recuperar algo anterior: una propuesta de otra ronda está en su carpeta; un `brief.md`, `moodboard.md`, `decisiones.md`, `DESIGN.md` o `tokens.css` anterior, en el historial de git (`git log -- <archivo>`). Enséñale las opciones antes de restaurar nada.

## Al cerrar cada fase
Actualiza `design/estado.md`, haz el commit de la fase y dile al usuario en una línea qué fase sigue y qué tendrá que decidir.

## Proyectos empezados con una versión anterior
Si `design/estado.md` existe pero no hay `design/decisiones.md`, o la fase 4 no indica etapa (4a/4b), el diseño empezó antes de las decisiones fijas. Antes de seguir:
1. Lee `eleccion.md` y `moodboard.md` y propón al usuario un `decisiones.md` inicial con lo que ya dijo que le gusta, con sus palabras. No lo escribas hasta que lo confirme.
2. Si el brief no tiene apartado "Esencial", pregúntale qué es esencial y añádelo.
3. Pregúntale si está en exploración (4a) o si ya quiere fijar la línea, y sigue desde ahí.

Si no existe `design/contenido.md` (el diseño empezó antes de la versión 0.5.0):
1. Escribe el inventario como en la fase 1, a partir de `contexto.md`, el brief y la fuente de datos, y añade la fila "Contenido" a `estado.md`.
2. Si el proyecto ya va por la fase 5 o después, haz el punto de paso «contenido real» antes de seguir. Si la fase 6 o la 7 ya empezaron, dile al usuario qué partes se hicieron con texto de relleno, para revisarlas cuando el contenido esté.
