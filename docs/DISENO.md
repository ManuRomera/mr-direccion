# MR- Dirección · Diseño

*English version: [DESIGN.md](DESIGN.md).*

## Arquitectura
Sin paso de compilación: módulos ES nativos de Foundry v13/v14. La lógica sin Foundry vive en `js/core/` y se prueba con `node --test`.

| Capa | Archivos | Qué hace |
|---|---|---|
| Núcleo puro | `core/schema` `perspective` `crossfade` `geometry` `markers` `autoconfig` `trono` | Esquema y validación, perspectiva de figuras, fundido, geometría, marcadores, autoconfiguración, conversor de Trono |
| Datos | `store.mjs`, `refs.mjs` | Configuración por escena (flag) + ajustes de mundo + registro en memoria; resolución de referencias |
| Audio | `audio.mjs` | Fundido cruzado, motivos, efectos, mezcla, ambiente |
| Figuras | `figures.mjs` | Colocar el reparto, escala por profundidad al arrastrar, cobertura de pantalla |
| Interfaz | `director.mjs`, `markers.mjs`, `editor.mjs`, `ui.mjs` | Barra, insignia/panel, editor (ApplicationV2), arrastre con botón derecho |
| Extras | `tutorial.mjs`, `example.mjs`, `api.mjs`, `settings.mjs`, `main.mjs` | Tour nativo, instalador del ejemplo, API pública, ajustes y atajos |

Nada usa `game.system.id`: lo específico de un sistema iría en un adaptador aparte (hoy no hace falta ninguno).

## Dónde se guarda cada cosa
- **Escena**: `flags.mr-direccion.config` (viaja con la escena, también en compendios/aventuras).
- **Partida** (mundo): ajuste `global` (fundido, motivos, efectos globales, hitos y relojes), `mix` (volumen y modo lectura; ver mezcla independiente), `figures` (opciones de figuras), `markerState` (hitos desbloqueados, relojes y `event`, el último aviso de reloj: viaja en el propio ajuste y cada cliente lo muestra al cambiar, sin sockets). Visibilidad: un hito `public:false` queda secreto aunque se logre (la mesa ni lo ve ni lo cuenta ni recibe aviso); un reloj es solo del GM salvo `public:true`; `announce:true` muestra a todos un aviso (título, casillas y `phrases`: una por casilla, o una sola para todas) al avanzar; Mayús + clic fuerza el aviso con una frase propia.
  - Mezcla compartida MR: `level` (nombre histórico) y `musicLevel` significan el mismo fader musical; `masterLevel` y `fxLevel` son multiplicadores independientes, ambos con valor inicial 1. Los mundos anteriores mantienen las ganancias antiguas, sin migración destructiva: al modificar la mezcla se guarda la estructura ampliada. La música conserva el nivel de los presets ambientales, el modo lectura atenúa solo música y el máster atenúa música y efectos. Los efectos conservan su ganancia original individual en `flags.mr-direccion.fxBaseVolume`, de modo que siguen sonando al nivel previsto y pueden recuperarse incluso tras pasar por cero. No se altera el volumen de pistas nativas ni el volumen local del navegador de cada jugador. API: `dispatch('level', '0.5')` sigue controlando música; alias `music-level`, `master-level`, `fx-level` (0–1) y `api.mix()` devuelve la mezcla normalizada.
- **Cliente**: barra visible, fondo, estilo, fundido propio, posición de la barra y de la insignia, estado del editor, tutorial ofrecido.
- **Memoria**: paquetes que otros módulos registran con `registerPack` (no se escriben en el mundo).

## Paquete de dirección (esquema 1)
```jsonc
{
  "schema": 1, "id": "mi-aventura", "title": "…", "version": "1.0.0",
  "settings": {
    "fade": 3.5,                                         // s; null = el del cliente / 3,5
    "motifs":  [{"id":"tension","label":"Tensión","icon":"eye","music":REF,"group":"pj"}],   // group: id de una división o ""
    "motifGroups": [{"id":"pj","label":"Pejotas"}],   // divisiones, en orden; dentro de cada una manda el orden de "motifs"
    "effects": [{"id":"campana","label":"Campana","icon":"bell","sound":REF}],   // chips globales
    "markers": {"milestones":[{"id":"x","label":"…","public":true}], "clocks":[{"id":"r","label":"…","segments":6,"public":false,"announce":false,"phrases":["…"]}]}
  },
  "scenes": [{
    "ref": REF,                 // escena
    "order": 0, "name": "",
    "reading": REF,             // JournalEntry o JournalEntryPage
    "music": REF,               // sonido de playlist o archivo
    "motifs": null | ["tension"],   // null = todos los que tengan música
    "cues": [{"label":"","icon":"wind","sound":REF}],
    "ambient": "light"|"dim"|"dark"|null,
    "figures": [{"ref":REF,"label":""}],     // actores
    "handouts": [{"ref":REF,"label":""}],    // diarios, páginas, actores o imágenes
    "images": [{"ref":REF,"label":"","pos":"c|tl|tr|bl|br"}], // imágenes de escena: baldosa en el centro o un cuadrante de lo visible (core/images.mjs); flag mr-direccion.image = índice
    "notes": "", "thumb": "ruta.webp",
    "mood": "combate"|"normal"|null,   // ánimo que reciben las figuras al mostrar la escena o colocarlas (solo las que tienen esa variante)
    "stage": {"mode": "horizon|vanishing|none", "eye": 0.5, "vp": [x,y]|null, "ref": [x0,y0,x1,y1]|null, "refM": 2.1, "anchors": [[x,y],…]}   // fracciones del fondo; sin mode = horizon
  }]
}
```
**REF** = `{"uuid"}` · `{"src"}` (archivo; crea un sonido en la lista «MR- Dirección») · `{"flag":[ámbito,clave,valor]}` · `{"name"}` · `{"sceneFlag":[ámbito,clave]}` (lectura enlazada por flags de escena, como hace Trono). Una cadena suelta se interpreta como uuid o ruta. `validatePack` normaliza (recorta rangos, descarta cues sin sonido, ids únicos), devuelve `errors` y `warnings` y rechaza esquemas futuros con un mensaje claro.

## Perspectiva
Tres modos por escena (`stage.mode`): **horizon** (línea `eye`), **vanishing** (punto de fuga: se marca el **rectángulo de salida** `ref`, donde acaba la perspectiva; como en un dibujo, cada esquina de la imagen se une con su esquina del rectángulo y las cuatro líneas se cruzan en el punto de fuga —`vpFromBox`, mínimos cuadrados si no es exacto—; sin rectángulo vale el punto manual `vp`; con cámara a nivel su altura hace de `eye` y la X no cambia el tamaño; cuando no hay apoyos, el reparto se escalona a lo largo de los rayos, `vpAnchors`) y **none** (vista cenital: sin escala, tamaño uniforme). `effectiveStage` resuelve cuál aplica; los modos son retrocompatibles (sin `mode` = horizon).

**Rectángulo y escala** (`stage.ref`, `stage.refM`): en modo punto de fuga es el rectángulo de salida (techo ≈ 2,7 m); en horizonte, una referencia de escala sobre un objeto de medida conocida (una puerta, 2,1 m). Con cámara a nivel, una persona de 1,75 m al pie del rectángulo mide `1,75/refM` de su alto; `refScale` convierte eso en un factor `k` sobre el modelo base (cabeza en el horizonte), que `figureSize` aplica. Sin referencia `k=1` y nada cambia; con ella, el tamaño 360 de la barra equivale a la escala real. `eyeFromRef` coloca el horizonte a la altura de los ojos (1,6 m) medida sobre el rectángulo.

Altura de una figura = `(pies − eye) · alto de escena / visible · k · fine · estatura · (píxeles / 360)`; la **estatura** es la bandera `mr-direccion.stature` del token o de su actor (enano 0,75, mediano 0,6, gigante 2; sin ella 1, acotada a 0,2–4). Con `visible = 0,885` y margen de pies `0,055` por defecto; cada ficha usa sus medidas reales (`js/core/metrics.mjs` lee su transparencia con un canvas, caché por imagen; si no son creíbles o la imagen no se puede leer se usan las de por defecto). El horizonte `eye` admite −3…1,5 (picado); `stage.k` es la escala calibrada y manda sobre la del rectángulo. En el editor (modo horizonte) hay dos calibraciones, ninguna con fichas. **«Marcar suelo»** (`calibrateFloor`, `stage.floor={quad,widthM}`): 4 esquinas sobre un rectángulo real del suelo (lejos-izq, lejos-der, cerca-der, cerca-izq) y lo que mide su borde de abajo; con la cámara a nivel los lados que se alejan convergen en la línea de horizonte (si hay dos puntos de fuga, ponderados por lo bien definidos que están, y su distancia da la focal), se deshace la perspectiva con cámara a 1 de altura y la medida real da la altura de la cámara hc, de modo que k = 1,75 / hc / (píxeles/360); `defaultFloorQuad` parte del horizonte y la escala actuales, así que sin tocarlo no cambia nada, y el resultado se recalcula en vivo con los lados prolongados hasta el horizonte. **Planos elevados** (`stage.planes=[{quad,widthM,k}]`, hasta 8): un rectángulo en una tarima, balcón o escalera; con el horizonte ya dado solo se calcula su escala y las figuras cuyos pies caen dentro (`planeK`, `inQuad`) usan esa k en vez de la de la escena; al cambiar el horizonte del suelo se recalculan. **«Calibrar con siluetas»** pone dos siluetas (`defaultSilhouettes`, que parten de la perspectiva actual y por tanto no cambian nada si no se tocan): se arrastran los pies y se estira la cabeza, `calibrate()` recalcula en vivo, se guarda al soltar y una silueta fantasma sigue al cursor con el tamaño de ese punto. Cada reajuste escribe `sort` = línea de los pies, para que lo más cercano se pinte delante. Solo se coloca sobre los puntos de apoyo del suelo; al arrastrar se recalcula conservando el centro y la línea de los pies. El tamaño inicial al crear una ficha solo se da a las colocadas por la barra (marca `placed`) o de actores de la lista; el resto de opciones (reajuste al mover, giro, regla, barra de tamaño) valen para todas las fichas de una escena configurada. En v13 el reajuste por profundidad es una segunda actualización tras el movimiento (`updateToken`; si la imagen aún no está medida, espera a medirla), y el giro hacia el movimiento también se reaplica ahí porque otros módulos pueden quitarlo.

**Métodos de calibración** (`stage.method`, pestaña Perspectiva en `js/perspective-tab.mjs`; `effectiveStage` resuelve cada uno a `{eye,k,vp?}`): `floor` = rectángulo de suelo (`calibrateFloor`, guarda `floor={quad,widthM}` y el `eye`/`k` resultantes); `exit` = pasillo o calle (rectángulo de salida `ref` → punto de fuga con `vpFromBox`, escala con `refScale` y `refM` = alto real del fondo); `people` = dos siluetas (`calibrate`, guarda `people`); `ref` = objeto de medida conocida (`ref` + `refM` y horizonte a mano o `eyeFromRef`); `manual` = `eye` y `k` a mano; `none` = sin perspectiva. Las escenas antiguas se traducen con `stageMethod` (sin nada que las calibre → `none`, como antes). Común a todos: `fine` (0,5–2) multiplica el tamaño en `figureSize`; `personHeight` da la altura de la silueta de prueba y de los puntos; los planos elevados (`planes`) se recalculan con `syncPlanes` cada vez que cambia el horizonte; sin puntos de colocación el reparto sigue `vpAnchors` desde el punto de fuga o el centro del horizonte.

## Fundido cruzado
La entrante se lanza **sin `await`** (`playSound` espera todo su fundido de entrada), las salientes paran a la vez y la entrante se rampa a mano con la misma duración → suma de volúmenes constante (`crossfadeGain`). Una pista que ya suena no se corta. Bucles: Ogg Opus ≤ 10 min (Foundry usa buffer: bucle sin hueco).

## Sonidos gestionados
Todo lo que suena desde la barra se reproduce con una **copia** en la lista «MR- Dirección» (modo desactivado, clave `canal|ruta`; la música se copia con bucle). Así no importa el modo de la lista de origen: en secuencial, Foundry corta los demás sonidos al reproducir uno y arranca el siguiente al acabar. Si la escena enlaza una lista nativa, esa pista se detiene al activar (`quiesceNative`). Con el audio aún bloqueado se espera a `game.audio.unlock` (máx. 2,5 s) antes de tocar un sonido.

## Asignación rápida
Lo que no tiene audio resoluble sale translúcido (`.mrd-off`) y su botón abre el selector (`picker.mjs`): música de escena, motivo (global), efecto de escena (o uno nuevo) y efecto global.

## API
`game.modules.get('mr-direccion').api`: `registerPack(pack)`, `importPack(pack, {replace})`, `exportPack()`, `validatePack`, `dispatch(action, arg)`, `sceneConfig(scene)`, `globalSettings()`, `openEditor(sceneId)`, `startTutorial()`, `installExample()`, `converters.trono(...)`.
Hooks: `mrDireccion.ready(api)`, `.packRegistered(pack)`, `.packImported(pack, informe)`, `.sceneChanged(scene, cfg)`, `.motif(id, scene)`, `.marker('milestone'|'clock', id, valor)`.
Acciones de `dispatch`: `view read activate music motif effect quiet level stop stop-effects ambient fit figures figure presentation resize resize-selected recenter compact editor tutorial markers marker clock handout`. En el argumento, `@` = escena actual (`@Dir[motif|tension~@]{Tensión}` es una pista clicable en un diario).

## Decisiones tomadas (las tres que se dejaban abiertas)
1. **Nombre visible**: «MR- Dirección» (id y repo `mr-direccion`).
2. **Audio de ejemplo**: el módulo base no trae motivos ni efectos propios; el audio vive solo en el paquete de ejemplo (sintetizado con ffmpeg, CC BY 4.0). Los motivos habituales se añaden con un botón en la pestaña Global y se asigna la música de cada uno.
3. **Editor**: ventana propia (ApplicationV2, recuerda posición, tamaño, escena y pestaña), abierta desde la barra, desde Configuración → Editor de dirección o con la API.

Otras: horizonte y apoyos se editan sobre el fondo de la escena; `cover` (cubrir pantalla) viene **desactivado** por defecto (en Trono sí, por sus fondos panorámicos); los cambios del editor se guardan al instante, sin botón «Guardar»; la barra se muestra vacía con «Abrir editor» si aún no hay escenas, para que el tutorial funcione desde el primer día.

## Pendiente / no verificado
- Foundry **v14** sin probar (solo hay v13.351 instalado); no se usan APIs obsoletas de v13.
- El audio se comprobó por estado y rampa de volumen, no al oído.
- El arrastre de documentos desde el directorio al editor sigue el patrón estándar (`TextEditor.getDragEventData`) pero solo se probó la lógica y los clics; no se probó con un arrastre de ratón real.
- *El Trono de la Sed* no se ha migrado a consumir el módulo: su paquete se importa y funciona (probado con la aventura importada), pero su barra propia sigue activa si ambos módulos lo están.

## Ánimos de las figuras
Ventana central `js/variants.mjs` (`MoodVariants`, id `mr-direccion-variants`): filas = actores del mundo, columnas = `global.moods`; filtra sin repintar (`filter`) y se repinta con `createActor/updateActor/deleteActor` y el ajuste `global`. `openVariants({actorId})` la centra en un personaje (lo usan el HUD y la ficha). Barra y panel de marcadores: `toFront` (`js/windows.mjs`) les da `ApplicationV2._maxZ+1` al tocarlos.

Variantes también desde la ficha del actor (hooks `getHeaderControlsApplicationV2` y, para fichas V1, `getActorSheetHeaderButtons`; solo máster). `actorOf` acepta token o actor; un actor sintético (token sin vincular) edita el del mundo.

Lista de ánimos en el ajuste `global.moods` (`[{id,label,icon}]`; sin guardar valen `DEFAULT_MOODS` y la etiqueta vacía se traduce con `MRDIR.Mood.<id>`; «normal» siempre existe y no se define). El máster asigna las imágenes desde el HUD del token (máscaras › Variantes…): bandera de actor `mr-direccion.moods = {id: ruta}`. Cambiar de ánimo (`js/moods.mjs`, `api.setMood(id, token?)`, sin token = los seleccionados) escribe `texture.src` y las banderas de token `mood` y `moodBase` (la imagen original, para volver a «Normal»); lo hace el propio dueño del token, sin sockets. El cambio va en una sola actualización con su reajuste (`swapPatch` de `figures.mjs`: busca los pies con las medidas de la imagen anterior y recoloca la nueva con los pies en el mismo sitio) y con `animation: {duration: 700, transition: 'fade'}`, el fundido de textura de Foundry (sin duración sería un corte); una segunda actualización con `animate: false` lo cortaría a medias. Al acabar el fundido Foundry redibuja la ficha: la deja invisible, clona el vídeo y lo arranca en un punto al azar. Para que no se vea ese hueco, `moods.mjs` envuelve `clear()` (v13) o `_clear()` (v14) del token: si la ficha acaba de cambiar de ánimo con fundido (`mrdSwap`, marcado en `updateToken` en cada cliente), pone en `canvas.primary` una copia fija de la imagen nueva (`PrimarySpriteMesh` con el mismo sitio, tamaño, elevación y orden), desactiva el arranque al azar para ese dibujo y retira la copia en `drawToken`, cuando el vídeo nuevo ya tiene fotograma. Otros movimientos siguen usando `mrdOldSrc = {idToken: rutaAnterior}` en el gancho `updateToken`; con perspectiva aplica la escala por profundidad y sin ella conserva la altura visible. Fuera de las escenas de Dirección solo se cambia la imagen. Si la textura es un vídeo, el HUD muestra además pausar/reanudar (`api.pauseVideo(paused?, token?)`, sin valor alterna): bandera de token `paused`, que manda sobre la bandera de escena `videosPaused` y esta sobre el ajuste de mundo `videosPaused` (barra › menú Ánimos, que también cambia el ánimo de las seleccionadas o de toda la escena con `setMoodMany`; `api.pauseSceneVideos(paused?, scene?)` y `api.pauseAllVideos(paused?)`, que borran las pausas de nivel inferior); cada cliente la aplica en `drawToken` y `updateToken` (quita el vídeo de `game.video.pending` para que el primer clic no lo arranque) y que se mantiene al cambiar de ánimo.
