<p align="center"><img src="docs/img/banner.webp" alt="MR- Dirección — la barra de dirección de escena para cualquier sistema de Foundry VTT · the scene direction bar for any Foundry VTT system" width="100%"></p>

<p align="center">
<a href="https://github.com/ManuRomera"><img alt="Manu Romera · Digital RPG Design" src="https://raw.githubusercontent.com/ManuRomera/ManuRomera/main/badges/mr-firma.svg" height="28"></a>
  <a href="https://github.com/ManuRomera/mr-direccion/releases/latest"><img alt="Versión" src="https://img.shields.io/github/v/release/ManuRomera/mr-direccion?style=for-the-badge&color=8b3448&label=release"></a>
<img alt="Foundry VTT v13" src="https://img.shields.io/badge/Foundry%20VTT-v13%20%C2%B7%20v14-c2a06b?style=for-the-badge">
<img alt="Cualquier sistema · Any system" src="https://img.shields.io/badge/sistema%20%C2%B7%20system-cualquiera%20%C2%B7%20any-28394d?style=for-the-badge">
<img alt="Castellano · English" src="https://img.shields.io/badge/idioma%20%C2%B7%20language-ES%20%C2%B7%20EN-8b3448?style=for-the-badge">
<a href="https://github.com/ManuRomera/mr-direccion/releases"><img alt="Descargas" src="https://raw.githubusercontent.com/ManuRomera/ManuRomera/main/badges/descargas/mr-direccion.svg"></a>
<a href="LICENSE"><img alt="Licencia" src="https://img.shields.io/badge/license-MIT-513443?style=for-the-badge"></a>
</p>


<h3 align="center">Lee la escena, muéstrala, cambia la música sin un solo corte,<br>lanza el trueno y coloca a la posadera sobre el suelo de verdad.<br>Todo desde una barra de cristal que cabe en 66 píxeles.</h3>
<h3 align="center">Read the scene, show it, change the music without a single gap,<br>fire the thunder and stand the innkeeper on the real floor.<br>All from a glass bar 66 pixels tall.</h3>

<p align="center"><b>🇪🇸 <a href="#-castellano">Castellano</a></b> &nbsp;·&nbsp; <b>🇬🇧 <a href="#-english">English</a></b> &nbsp;·&nbsp; <a href="https://github.com/ManuRomera/mr-direccion/releases/latest/download/module.json"><b>⬇️ Manifest</b></a><br><sub>Interfaz, tutorial y ejemplo en los dos idiomas · Interface, tour and example in both languages</sub></p>

---

<p align="center"><img src="docs/img/recorrido.gif" alt="Recorrido · Walkthrough: glass bar, figures in perspective, motifs, scene preview, markers, editor, floor, classic style and no-background bar" width="100%"></p>

## 🇪🇸 Castellano

<p align="center"><a href="#-instalar"><b>⚡ Instalar</b></a> · <a href="#-crea-tu-paquete-en-10-minutos"><b>🧭 Tu paquete en 10 minutos</b></a> · <a href="docs/DISENO.md"><b>📐 Diseño y API</b></a></p>

### 🎬 Qué es

**Ejemplo fotográfico / Photo-based sample (v0.5.1):** [Galería de escenas y tokens](docs/POSADA_GALERIA.md) · [Fotógrafos, licencias y créditos / Image credits](examples/posada/ASSET_CREDITS.md). Estas imágenes acompañan un ejemplo opcional: el módulo funciona en cualquier mundo y sistema de Foundry v13.



Una **barra de dirección** que solo ve el GM, nacida en *MR · El Trono de la Sed* y convertida en un módulo **independiente del sistema**. No lleva contenido: **tú (o el módulo de tu aventura) le dices qué música, qué efectos, qué personajes, qué lectura y qué ayudas van en cada escena**, sin tocar un archivo. Con un editor propio, o con un paquete JSON que se importa en un clic.

<p align="center"><img src="docs/img/glass.webp" alt="La barra en estilo Cristal líquido sobre el banquete de la Corte, con cinco figuras a escala de perspectiva sobre el suelo" width="100%"></p>

<p align="center"><sub>Capturas reales en un mundo con <i>MR · El Trono de la Sed</i>: 29 escenas, 12 motivos y el reparto colocado por perspectiva.</sub></p>

### ✨ Qué hace

| | |
|---|---|
| 🎞️ **Selector de escena con vista previa** | Menú propio; deja el cursor **1 s** sobre una escena y aparece su miniatura, colocada para no salirse de pantalla. |
| 🗂️ **Carpetas y escenas ocultas** | El menú agrupa por carpetas (la de la escena actual, resaltada y abierta) y deja **ocultar** escenas o carpetas que aún no hacen falta, con un ojo; se recuperan con «mostrar lo oculto». |
| ↔️ **Barra horizontal o vertical** | Un botón la pasa a **vertical** para los márgenes izquierdo o derecho; se arrastra con el botón derecho y recuerda su sitio en cada orientación. |
| 📖 **Leer escena** | Abre la lectura inicial (diario o página) con **pistas clicables** `@Dir[…]` que lanzan música, efectos o ambiente. |
| 🖼️ **Imágenes de escena** | Para lo que pasa en la escena y no merece una escena propia: vincula imágenes a cada escena (páginas de imagen, diarios, actores o archivos; desde el **explorador de archivos de Foundry** puedes marcar **varias de golpe**) y desde la barra las pones en pantalla para todos como **baldosa**, en el **centro** o en uno de los **cuatro cuadrantes**. Se estiran por las esquinas, se mueven a otro cuadrante con un clic y se quitan con otro. |
| 📺 **Mostrar a todos** | Activa la escena para los jugadores y arranca su música y su ambiente. |
| 🎼 **Música sin huecos** | **Fundido cruzado** (3,5 s por defecto, configurable) entre pistas, también al repetir la misma. Bucles Ogg Opus. |
| ⚡ **Asignar audio al vuelo** | Lo que aún no tiene audio sale translúcido: púlsalo y elige un sonido (con buscador y ▶ para oírlo) sin abrir el editor. |
| 🌩️ **Motivos y efectos** | Batalla, tensión, persecución, sigilo, horror…: lista **editable por partida**, que puedes repartir en **divisiones** propias (por pejota, por ánimo, por lo que quieras) y ordenar arrastrando, desde el propio menú o desde el editor. Chips de efectos por escena y globales, como interruptores: se ve claramente cuáles suenan. |
| 🔉 **Mezcla** | Volumen, **Modo lectura** (baja el fondo), Parar audio y **ambiente** claro/penumbra/oscuro (luz y volumen a la vez, recordado por escena). |
| 📏 **Barra de tamaño** | Deslizador en px (máximo editable) que actúa en directo sobre **Todas** o sobre las **Seleccionadas**; giro hacia el movimiento y quitar la línea de desplazamiento, para todas las fichas de la escena. |
| 🧍 **Figuras con perspectiva** | Coloca protagonistas y PNJ sobre el **suelo real** del fondo con el tamaño que les toca según la profundidad, y lo recalcula al arrastrar. La pestaña Perspectiva reúne **seis métodos de calibración**, cada uno con su explicación y sus pasos: **rectángulo de suelo** (recomendado), **pasillo o calle** (punto de fuga), **dos personas**, **objeto de medida conocida**, **a mano** y **sin perspectiva** para mapas cenitales. Con cualquiera: **ajuste fino** del tamaño, **silueta de prueba** que sigue al cursor, **puntos de colocación** y **planos elevados** (tarimas, balcones, escaleras) con su propia escala o una altura fija, y **suelo pisable**: una figura soltada sobre un muro baja al suelo más cercano. Mide la transparencia de cada ficha para apoyar los pies donde toca y pinta delante la figura más cercana. |
| 🎭 **Ánimos de las figuras** | El máster prepara **variantes** de cada personaje (asustado, combate, investigación, herido, alegre… o los ánimos que quiera, editables por partida) en una sola ventana, **Variantes de ánimo** (pestaña Actores), y cada jugador cambia la suya con un clic desde el **menú del token** (clic derecho › máscaras). Cada escena puede poner un ánimo a todos al mostrarla. La figura conserva los pies y la altura visible aunque la variante esté encuadrada de otra forma. |
| 🕯️ **Marcadores** | **Hitos** que logra el GM (cada uno se revela a la mesa o se queda secreto) y **relojes** de N segmentos, ocultos o públicos reloj a reloj. Al avanzar un reloj sale un **aviso a la mesa** con su título y una frase opcional (Mayús + clic para escribirla al momento). Insignia arrastrable. |
| 🖱️ **Se coloca donde quieras** | Toda la barra se arrastra con el **botón derecho**; la posición se recuerda y se restablece. Menús que se cierran al hacer clic fuera. |
| 🪟 **Estilos** | **Cristal líquido** (por defecto) o Clásico, con o sin fondo, compacta o plegada. |
| ✏️ **Editor del GM** | Arrastra desde el directorio, elige el método de perspectiva, **Autoconfigurar**, copia de otra escena, importa y exporta. |
| 🎓 **Tutorial guiado** | Tour nativo de Foundry en castellano o inglés; se ofrece la primera vez y se repite desde Configuración → Tours. |
| 🖥️ **Ventanas para cualquier pantalla** | El editor y los diálogos se **escalan en proporción a tu pantalla** (referencia: monitor 1080p) y nunca se salen ni pierden sus botones; en un portátil de 15″ se ven igual de «grandes» que en un monitor. Se puede fijar a mano en Ajustes → «Tamaño de las ventanas». |
| ♿ **Accesible** | Roles y `aria-*`, foco visible, `prefers-reduced-motion`, es/en. |

<p align="center"><img src="docs/img/animos.gif" alt="Thierry Renault, de El Reinado del Terror, cambia de ánimo desde el menú del token: normal, asustado, en combate, investigando, herido y alegre" width="100%"><br><sub><b>Ánimos de las figuras</b>: un clic en el menú del token (clic derecho › máscaras) y la figura cambia de variante, con los pies en el mismo sitio. Ejemplo: <i>MR- El Reinado del Terror</i>.</sub></p>

<table>
<tr>
<td width="50%"><img src="docs/img/animos.webp" alt="El cuartel de la guardia con cinco soldados que han pasado a la vez a su variante de combate"><br><sub><b>Ánimo de la escena</b>: con «Combate» en la escena, todas las figuras que tienen esa variante cambian a la vez al mostrarla.</sub></td>
<td width="50%"><img src="docs/img/variantes.webp" alt="Ventana Variantes de ánimo con los seis investigadores de El Reinado del Terror y sus cinco ánimos cada uno"><br><sub><b>Variantes de ánimo</b>: se preparan todos los personajes en una tabla, con búsqueda y filtros (con variantes, incompletos, todos, tipo de actor).</sub></td>
</tr>
</table>

<details><summary><b>Cómo se usan los ánimos</b> (3 pasos)</summary>

1. **Imágenes de cada personaje** (máster): ventana **Variantes de ánimo**, que se abre desde la pestaña **Actores** (botón de arriba), desde el menú ⋮ de la ficha del actor, desde el menú del token (clic derecho › máscaras) o desde la barra (controles › Variantes de ánimo). Pulsa una casilla para elegir la imagen; un personaje no tiene que tener todos los ánimos. Una imagen por ánimo, encuadrada como la original (cuerpo entero, pies a la misma altura); también vale un token animado en vídeo (WebM); para dejarlos como imagen fija ante toda la mesa, el máster usa el menú **Ánimos** de la barra (ver abajo); uno solo se pausa también desde su menú (clic derecho › botón de pausa), que también puede usar el jugador que lo controla. Se guardan en el actor y valen para todos sus tokens.
2. **Qué ánimos hay en la partida**: barra de Dirección › controles › **Editor** › pestaña **Global** › «Ánimos de las figuras» (añadir, renombrar, icono, quitar).
3. **Cambiar el ánimo en plena partida** (máster): botón **Ánimos** de la barra. Elige **Seleccionados** (las fichas que tengas seleccionadas) o **Toda la escena** y pulsa un ánimo: cambia a la vez todas las que tienen esa variante (el número de cada botón dice cuántas). En el mismo menú, **Pausar animación** deja como imagen fija los tokens de vídeo elegidos (con «Toda la escena», también los que se coloquen después) y **Pausar en todas las escenas** los congela todos. Los jugadores cambian el ánimo y pausan sus fichas desde el menú del token (clic derecho).
4. **Ánimo de una escena** (opcional): **Editor** › pestaña **Escena** › «Ánimo al mostrar». Lo reciben, al mostrar la escena o al colocarlas, las figuras que tienen esa variante.

Los jugadores cambian el suyo con clic derecho sobre su token › máscaras.
</details>

<table>
<tr>
<td width="50%"><img src="docs/img/motifs.webp" alt="Menú de motivos de El Trono de la Sed repartido en tres divisiones (Combate, Atmósfera y Momentos clave), con Horror sonando y Latido a medio arrastrar"><br><sub><b>Motivos</b> editables por partida y repartidos en <b>divisiones</b> propias, que se crean y ordenan arrastrando desde el propio menú; pulsa el activo para volver a la música de la escena.</sub></td>
<td width="50%"><img src="docs/img/preview.webp" alt="Vista previa de escena al dejar el cursor"><br><sub><b>Vista previa</b> al cabo de 1 s sobre una escena.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/img/markers.webp" alt="Panel de marcadores con reloj e hitos"><br><sub><b>Marcadores</b>: reloj de las siete lámparas e hitos secretos.</sub></td>
<td width="50%"><img src="docs/img/perspectiva.webp" alt="Pestaña Perspectiva con el método pasillo o calle"><br><sub><b>Pasillo o calle</b>: dibujas el fondo y las líneas esquina a esquina, como en un dibujo, fijan el punto de fuga, el horizonte y la escala. Arriba, los seis métodos y los pasos del elegido.</sub></td>
</tr>
<tr>
<td colspan="2"><img src="docs/img/hitos-relojes.webp" alt="Editor, pestaña Global: hitos en dos columnas y relojes en tarjetas con sus frases"><br><sub><b>Hitos y relojes</b> en el editor (pestaña Global): cada hito en una línea; cada reloj con sus casillas, si es visible, si avisa a la mesa y las frases al avanzar.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/img/suelo.webp" alt="Editor con un rectángulo de suelo dibujado en perspectiva sobre la imagen"><br><sub><b>Rectángulo de suelo</b> (recomendado): cuatro esquinas sobre algo rectangular del suelo y su ancho real; el horizonte y la escala salen solos y la silueta de prueba sigue al cursor.</sub></td>
<td width="50%"><img src="docs/img/siluetas.webp" alt="Editor con dos siluetas de calibración y la silueta fantasma"><br><sub><b>Dos personas</b>: arrastra dos siluetas y estira sus cabezas hasta la altura de una persona en ese punto; el horizonte y la escala salen solos.</sub></td>
</tr>
<tr>
<td colspan="2"><img src="docs/img/imagenes.webp" alt="Menú Imágenes de la barra con una imagen puesta en el cuadrante de arriba a la derecha"><br><sub><b>Imágenes de escena</b>: cada imagen con sus cinco recuadros (centro y cuadrantes); aparece como baldosa para todos y se estira por las esquinas.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/img/altavoz.webp" alt="Aviso a la mesa al avanzar un reloj"><br><sub><b>Altavoz</b>: al avanzar un reloj, a los jugadores les sale su título, las casillas y una frase de sabor.</sub></td>
<td width="50%"><img src="docs/img/relojes-gm.webp" alt="Panel del GM con relojes públicos y avisos"><br><sub><b>Relojes del GM</b>: el ojo los hace públicos y el altavoz activa el aviso; también hay un ojo por hito.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/img/classic.webp" alt="Estilo clásico"><br><sub>Estilo <b>Clásico</b>.</sub></td>
<td width="50%"><img src="docs/img/nobg.webp" alt="Barra sin fondo"><br><sub>Barra <b>sin fondo</b>.</sub></td>
</tr>
</table>

<p align="center"><img src="docs/img/editor.webp" alt="El editor del GM" width="100%"></p>

### 📘 Manual paso a paso

[**Manual en PDF**](https://github.com/ManuRomera/mr-direccion/raw/main/docs/manual/MR-Direccion-manual-es.pdf) (26 páginas): cada parte del módulo con pasos numerados y capturas, índice con enlaces, marcadores y **palabras clave** para ir directo al tema. También en [inglés](https://github.com/ManuRomera/mr-direccion/raw/main/docs/manual/MR-Direccion-manual-en.pdf).

### ⚡ Instalar

En Foundry: **Módulos de complemento → Instalar módulo** y pega el manifest:

```
https://github.com/ManuRomera/mr-direccion/releases/latest/download/module.json
```

Funciona con **cualquier sistema** (probado con Cairn, dnd5e, Legend in the Mist y Mothership en Foundry v13 y v14). Actívalo en tu mundo: aparece la barra, solo para el GM.

### 🧭 Crea tu paquete en 10 minutos

1. **Prueba el ejemplo (1 min).** Barra → ⚙ → **Editor** → **Instalar ejemplo**. Crea tres escenas, tres figuras, una lista de reproducción con audio libre y lo deja todo configurado: «La Posada del Cuervo».
2. **Abre el Editor** y elige una escena propia.
3. **Música y lectura (2 min).** Arrastra un sonido de una lista de reproducción a *Música de la escena* y un diario o página a *Lectura inicial*. También puedes escribir la ruta de un archivo de audio. O pulsa **Autoconfigurar** y revisa el borrador.
4. **Efectos y motivos (2 min).** Arrastra sonidos a *Efectos de la escena*. En la pestaña **Global** pulsa *Añadir motivos habituales* y arrastra la música de cada uno.
5. **Perspectiva (2 min).** En *Perspectiva* elige **Horizonte** (arrastra la línea punteada hasta la altura de los ojos de un personaje de pie) o **Punto de fuga** (dibuja el **rectángulo de salida**, donde acaba el pasillo o la calle: las líneas de las cuatro esquinas de la imagen hasta las suyas fijan el punto de fuga, el horizonte y la escala; indica su altura real, techo ≈ 2,7 m) y haz clic en el suelo para marcar dónde se pisa. Para un mapa cenital elige **Ninguna**: las figuras no cambian de tamaño. Arrastra actores a *Figuras* y, en la barra, **Figuras → Colocar el reparto**.
6. **Ayudas y marcadores (2 min).** Arrastra diarios o imágenes a *Ayudas*; en Global crea hitos y relojes: marca cuáles se revelan o son públicos, cuáles avisan a la mesa al avanzar y sus frases de sabor.
7. **Compártelo.** **Exportar paquete** guarda un JSON; **Importar paquete** lo aplica en otro mundo (las escenas se enlazan por la referencia que indique el paquete).

Una pista clicable dentro de un diario: `@Dir[motif|tension~@]{Tensión}` (el `@` es la escena actual) o `@Dir[effect|g~campana]{Campana}`.

#### Paquete a mano
Ejemplo mínimo (más en [`examples/posada/pack.json`](examples/posada/pack.json) y [`docs/DISENO.md`](docs/DISENO.md)):

```json
{ "schema": 1, "id": "mi-aventura", "scenes": [
  { "ref": {"name": "La sala común"}, "music": {"src": "audio/hogar.ogg"},
    "cues": [{"label": "Puerta", "icon": "door-open", "sound": {"src": "audio/puerta.ogg"}}],
    "stage": {"eye": 0.5, "anchors": [[0.5, 0.8], [0.35, 0.9]]} } ] }
```

### 🧩 Para autores de aventuras

Tu módulo puede llevar su propia dirección y dejar de llevar su director:

```js
Hooks.once('mrDireccion.ready', async api => {
  const pack = await (await fetch('modules/mi-aventura/direccion.json')).json();
  api.registerPack(pack);          // en memoria: no escribe en el mundo
});
Hooks.on('mrDireccion.sceneChanged', (scene, cfg) => { /* … */ });
```

`registerPack`, `importPack`, `exportPack`, `dispatch(accion, arg)` y los hooks `mrDireccion.sceneChanged`, `.motif` y `.marker` están descritos en [`docs/DISENO.md`](docs/DISENO.md). Conversor desde *El Trono de la Sed*: `node tools/convert_trono.mjs <carpeta-de-trono>` genera [`examples/trono-de-la-sed.pack.json`](examples/trono-de-la-sed.pack.json) (29 escenas, 12 motivos), que se importa con el Editor. Aventuras que ya la usan: [MR- EIDOLON](https://github.com/ManuRomera/mr-eidolon) (Mothership, ES/EN) y [MR · El Trono de la Sed](https://github.com/ManuRomera/mr-trono-de-la-sed) (Legend in the Mist).

### 🛠️ Desarrollo

```bash
npm test                 # node --test: perspectiva, fundido, geometría, esquema, migración desde Trono…
python3 tools/verify-audio.py   # Ogg Opus, ≤ 10 min, −26 LUFS
node scripts/zip.mjs     # dist/mr-direccion-vX.Y.Z.zip + module.json
```

Publicación: etiqueta `vX.Y.Z` → el workflow ejecuta los tests, empaqueta y sube `module.json` + zip a la release.

### 📜 Créditos y licencias
Código: MIT. Imágenes y audio del paquete de ejemplo: obra propia, CC BY 4.0 (atribución a Manu Romera). Diseño de la barra: *MR · El Trono de la Sed*. Hecho por [Manu Romera](https://github.com/ManuRomera).

---

## 🇬🇧 English

<p align="center"><a href="#-install"><b>⚡ Install</b></a> · <a href="#-your-pack-in-10-minutes"><b>🧭 Your pack in 10 minutes</b></a> · <a href="docs/DESIGN.md"><b>📐 Design and API</b></a></p>

### 🎬 What it is

A GM-only **direction bar**, born in *MR · The Throne of Thirst* and turned into a **system-agnostic** module. It ships no content: **you (or your adventure module) tell it which music, effects, characters, read-aloud text and handouts belong to each scene**, without touching a file. With its own editor, or with a JSON pack imported in one click.

<p align="center"><img src="docs/img/glass-en.webp" alt="The bar in Liquid Glass style over the Nest Zero scene of MR- EIDOLON" width="100%"></p>

<p align="center"><sub>Real captures in English in a world with <i>MR- EIDOLON</i> (Mothership): nine image scenes, five motifs, three clocks and four milestones.</sub></p>

### ✨ What it does

| | |
|---|---|
| 🎞️ **Scene picker with preview** | Its own menu; rest the cursor on a scene for **1 s** and its thumbnail appears, placed so it never leaves the screen. |
| 🗂️ **Folders and hidden scenes** | The menu groups scenes by folder (the current scene's folder is highlighted and kept open) and lets you **hide** scenes or folders you don't need yet with an eye button; bring them back with “show hidden”. |
| ↔️ **Horizontal or vertical bar** | One button turns it **vertical** for the left or right margin; drag it with the right button and it remembers its place in each orientation. |
| 📖 **Read scene** | Opens the read-aloud text (journal or page) with **clickable cues** `@Dir[…]` that fire music, effects or ambience. |
| 🖼️ **Scene images** | For what happens in a scene that doesn’t deserve a scene of its own: link images to each scene (image pages, journals, actors or files; from **Foundry’s file browser** you can tick **several at once**) and put them on screen for everyone from the bar as a **tile**, in the **centre** or in one of the **four quadrants**. Stretch them by the corners, move them to another quadrant with one click and remove them with another. |
| 📺 **Show to everyone** | Activates the scene for the players and starts its music and ambience. |
| 🎼 **Gapless music** | **Crossfade** (3.5 s by default, configurable) between tracks, even when replaying the same one. Ogg Opus loops. |
| ⚡ **Assign audio on the fly** | Anything without audio shows translucent: press it and pick a sound (with search and ▶ preview) without opening the editor. |
| 🌩️ **Motifs and effects** | Battle, tension, chase, stealth, horror…: an **editable list per world** that you can split into your own **sections** (per PC, per mood, anything you like) and reorder by dragging, from the menu itself or from the editor. Scene and global effect chips work as toggles, so you always see which ones are playing. |
| 🔉 **Mix** | Volume, **Reading mode** (ducks the background), Stop audio and **ambience** light/dim/dark (lighting and volume at once, remembered per scene). |
| 📏 **Size bar** | A px slider (editable maximum) that works live on **All** or **Selected** tokens; turn toward movement and remove the movement ruler, for every token in the scene. |
| 🧍 **Figures in perspective** | Place PCs and NPCs on the **real floor** of the background at the size their depth calls for, recomputed while dragging. The Perspective tab gathers **six calibration methods**, each with its explanation and steps: **floor rectangle** (recommended), **corridor or street** (vanishing point), **two people**, **object of known size**, **by hand** and **no perspective** for top-down maps. With any of them: **fine size adjustment**, a **test silhouette** that follows the cursor, **placement points** and **raised planes** (platforms, balconies, stairs) with their own scale or a fixed height, and a **walkable floor**: a figure dropped on a wall moves down to the nearest floor. It measures each token’s transparency to plant the feet where they belong and draws the nearest figure in front. |
| 🎭 **Figure moods** | The GM prepares **variants** of each character (scared, combat, investigation, wounded, cheerful… or any moods you like, editable per world) in a single window, **Mood variants** (Actors tab), and each player switches theirs with one click from the **token menu** (right click › masks). Each scene can set a mood for everyone when it is shown. The figure keeps its feet and visible height even if the variant is framed differently. |
| 🕯️ **Markers** | **Milestones** the GM achieves (each one is revealed to the table or stays secret) and **clocks** of N segments, hidden or public clock by clock. Advancing a clock shows the table an **announcement** with its title and an optional line (Shift + click to write one on the spot). Draggable badge. |
| 🖱️ **Put it anywhere** | Drag the whole bar with the **right mouse button**; the position is remembered and can be reset. Menus close when you click outside. |
| 🪟 **Styles** | **Liquid Glass** (default) or Classic, with or without background, compact or folded. |
| ✏️ **GM editor** | Drag from the sidebar, choose the perspective method, **Auto-configure**, copy from another scene, import and export. |
| 🎓 **Guided tour** | Native Foundry tour in English or Spanish, offered the first time and repeatable from Settings → Tours. |
| 🖥️ **Windows for any screen** | The editor and dialogs **scale in proportion to your screen** (reference: a 1080p monitor) and never spill out or lose their buttons; on a 15″ laptop they look as “big” as on a monitor. Can be fixed by hand in Settings → “Window size”. |
| ♿ **Accessible** | Roles and `aria-*`, visible focus, `prefers-reduced-motion`, English and Spanish. |

<p align="center"><img src="docs/img/animos-en.gif" alt="Thierry Renault, from Reign of Terror, switches mood from the token menu: normal, scared, in combat, investigating, wounded and cheerful" width="100%"><br><sub><b>Figure moods</b>: one click in the token menu (right click › masks) and the figure switches variant, with its feet in the same spot. Example: <i>MR- El Reinado del Terror</i>.</sub></p>

<table>
<tr>
<td width="50%"><img src="docs/img/animos-en.webp" alt="The guard barracks with five soldiers who switched to their combat variant at once"><br><sub><b>Scene mood</b>: with “Combat” set on the scene, every figure that has that variant switches at once when it is shown.</sub></td>
<td width="50%"><img src="docs/img/variantes-en.webp" alt="Mood variants window with the six investigators from Reign of Terror and their five moods each"><br><sub><b>Mood variants</b>: prepare every character in one table, with search and filters (with variants, incomplete, all, actor type).</sub></td>
</tr>
</table>

<details><summary><b>How to use moods</b> (3 steps)</summary>

1. **Each character's images** (GM): the **Mood variants** window, opened from the **Actors** tab (button at the top), the actor sheet's ⋮ menu, the token menu (right click › masks) or the bar (controls › Mood variants). Click a cell to pick the image; a character doesn't need every mood. One image per mood, framed like the original (full body, feet at the same height); an animated video token (WebM) works too; to freeze them as a still image for the whole table, the GM uses the bar's **Moods** menu (see below); a single one can also be paused from its menu (right click › pause button), which the player who controls it can use too. They are stored on the actor and apply to all its tokens.
2. **Which moods the world has**: Direction bar › controls › **Editor** › **Global** tab › “Figure moods” (add, rename, icon, remove).
3. **Change moods during play** (GM): the bar's **Moods** button. Choose **Selected** (the tokens you have selected) or **Whole scene** and click a mood: every token that has that variant changes at once (each button shows how many). In the same menu, **Pause animation** freezes the chosen video tokens as a still image (with “Whole scene”, tokens placed later too) and **Pause in every scene** freezes them all. Players change mood and pause their own tokens from the token menu (right click).
4. **A scene's mood** (optional): **Editor** › **Scene** tab › “Mood when shown”. Figures that have that variant take it when the scene is shown or when they are placed.

Players switch theirs with right click on their token › masks.
</details>

<table>
<tr>
<td width="50%"><img src="docs/img/motifs-en.webp" alt="EIDOLON motifs menu split into two sections (Danger and Quiet moments), with Horror playing"><br><sub><b>Motifs</b>, editable per world and split into your own <b>sections</b>, created and reordered by dragging right in the menu; press the active one to return to the scene music.</sub></td>
<td width="50%"><img src="docs/img/markers-en.webp" alt="Markers panel with clocks and milestones, and the figures menu"><br><sub><b>Markers</b> (three clocks and the evidence milestones) and the <b>Figures</b> menu with the size bar.</sub></td>
</tr>
<tr>
<td colspan="2"><img src="docs/img/hitos-relojes-en.webp" alt="Editor, Global tab: milestones in two columns and clocks as cards with their lines"><br><sub><b>Milestones and clocks</b> in the editor (Global tab): each milestone on one line; each clock with its segments, whether it is visible, whether it tells the table, and its lines on advance.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/img/perspectiva-en.webp" alt="Perspective tab with the corridor or street method"><br><sub><b>Corridor or street</b>: you draw the far end and the corner-to-corner lines, as in a drawing, fix the vanishing point, the horizon and the scale. On top, the six methods and the chosen one’s steps.</sub></td>
<td width="50%"><img src="docs/img/preview.webp" alt="Scene preview after resting the cursor"><br><sub><b>Preview</b> after 1 s on a scene.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/img/suelo-en.webp" alt="Editor with a floor rectangle drawn in perspective over the image"><br><sub><b>Floor rectangle</b> (recommended): four corners on something rectangular on the floor and its real width; the horizon and scale come out on their own and the test silhouette follows the cursor.</sub></td>
<td width="50%"><img src="docs/img/siluetas-en.webp" alt="Editor with two calibration silhouettes and the ghost silhouette"><br><sub><b>Two people</b>: drag two silhouettes and stretch their heads to a person’s height at that spot; the horizon and scale come out on their own.</sub></td>
</tr>
<tr>
<td colspan="2"><img src="docs/img/imagenes-en.webp" alt="The bar’s Images menu with one image placed in the top-right quadrant"><br><sub><b>Scene images</b>: each image with its five squares (centre and quadrants); it appears as a tile for everyone and stretches by its corners.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/img/altavoz-en.webp" alt="Announcement to the table when a clock advances"><br><sub><b>Loudspeaker</b>: when a clock advances, players get its title, the segments and a flavour line.</sub></td>
<td width="50%"><img src="docs/img/relojes-gm-en.webp" alt="GM panel with public clocks and announcements"><br><sub><b>GM clocks</b>: the eye makes them public and the loudspeaker turns the announcement on; each milestone has an eye too.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/img/classic.webp" alt="Classic style"><br><sub><b>Classic</b> style.</sub></td>
<td width="50%"><img src="docs/img/nobg.webp" alt="Bar without background"><br><sub>Bar <b>without background</b>.</sub></td>
</tr>
</table>

<p align="center"><img src="docs/img/editor-en.webp" alt="The GM editor" width="100%"></p>

### 📘 Step-by-step guide

[**PDF guide**](https://github.com/ManuRomera/mr-direccion/raw/main/docs/manual/MR-Direccion-manual-en.pdf) (26 pages): every part of the module with numbered steps and screenshots, a linked table of contents, PDF bookmarks and **keywords** to jump straight to a topic. Also in [Spanish](https://github.com/ManuRomera/mr-direccion/raw/main/docs/manual/MR-Direccion-manual-es.pdf).

### ⚡ Install

In Foundry: **Add-on Modules → Install Module** and paste the manifest:

```
https://github.com/ManuRomera/mr-direccion/releases/latest/download/module.json
```

Works with **any system** (tested with Cairn, dnd5e, Legend in the Mist and Mothership on Foundry v13 and v14). Enable it in your world: the bar appears, GM only.

### 🧭 Your pack in 10 minutes

1. **Try the example (1 min).** Bar → ⚙ → **Editor** → **Install example**. It creates three scenes, three figures and a playlist with free audio, all configured: “The Raven Inn”.
2. **Open the Editor** and pick one of your own scenes.
3. **Music and read-aloud (2 min).** Drag a sound from a playlist into *Scene music* and a journal or page into *Opening reading*. You can also type an audio file path. Or press **Auto-configure** and review the draft.
4. **Effects and motifs (2 min).** Drag sounds into *Scene effects*. In the **Global** tab press *Add common motifs* and drag the music for each one.
5. **Perspective (2 min).** In *Perspective* choose **Horizon** (drag the dotted line to the eye height of a standing character) or **Vanishing point** (draw the **exit rectangle**, where the corridor or street ends: the lines from the four corners of the image to its corners fix the vanishing point, the horizon and the scale; enter its real height, ceiling ≈ 2.7 m) and click the floor to mark where people stand. For a top-down map choose **None**: figures keep their size. Drag actors into *Figures* and, on the bar, **Figures → Place the cast**.
6. **Handouts and markers (2 min).** Drag journals or images into *Handouts*; create milestones and clocks in Global: choose which are revealed or public, which tell the table when they advance, and their flavour lines.
7. **Share it.** **Export pack** saves a JSON; **Import pack** applies it in another world (scenes are linked by the reference the pack gives).

A clickable cue inside a journal: `@Dir[motif|tension~@]{Tension}` (`@` is the current scene) or `@Dir[effect|g~bell]{Bell}`.

#### Pack by hand
Minimal example (more in [`examples/posada/pack.en.json`](examples/posada/pack.en.json) and [`docs/DESIGN.md`](docs/DESIGN.md)):

```json
{ "schema": 1, "id": "my-adventure", "scenes": [
  { "ref": {"name": "The common room"}, "music": {"src": "audio/hearth.ogg"},
    "cues": [{"label": "Door", "icon": "door-open", "sound": {"src": "audio/door.ogg"}}],
    "stage": {"eye": 0.5, "anchors": [[0.5, 0.8], [0.35, 0.9]]} } ] }
```

### 🧩 For adventure authors

Your module can ship its own direction and drop its own director:

```js
Hooks.once('mrDireccion.ready', async api => {
  const pack = await (await fetch('modules/my-adventure/direction.json')).json();
  api.registerPack(pack);          // in memory: nothing is written to the world
});
Hooks.on('mrDireccion.sceneChanged', (scene, cfg) => { /* … */ });
```

`registerPack`, `importPack`, `exportPack`, `dispatch(action, arg)` and the hooks `mrDireccion.sceneChanged`, `.motif` and `.marker` are described in [`docs/DESIGN.md`](docs/DESIGN.md). Converter from *The Throne of Thirst*: `node tools/convert_trono.mjs <trono-folder>` writes [`examples/trono-de-la-sed.pack.json`](examples/trono-de-la-sed.pack.json) (29 scenes, 12 motifs), which you import from the Editor. Adventures that already use it: [MR- EIDOLON](https://github.com/ManuRomera/mr-eidolon) (Mothership, ES/EN) and [MR · El Trono de la Sed](https://github.com/ManuRomera/mr-trono-de-la-sed) (Legend in the Mist).

### 🛠️ Development

```bash
npm test                 # node --test: perspective, crossfade, geometry, schema, Trono migration…
python3 tools/verify-audio.py   # Ogg Opus, ≤ 10 min, −26 LUFS
node scripts/zip.mjs     # dist/mr-direccion-vX.Y.Z.zip + module.json
```

Release: tag `vX.Y.Z` → the workflow runs the tests, packages and uploads `module.json` + zip to the release.

### 📜 Credits and licenses
Code: MIT. Images and audio of the example pack: original work, CC BY 4.0 (credit Manu Romera). Bar design: *MR · The Throne of Thirst*. Made by [Manu Romera](https://github.com/ManuRomera).

### Experimental: MR Deck Pro / MR Deck Pro experimental

La versión beta integra un menú **Opciones en desarrollo** en Ajustes de MR Dirección. Es opcional, solo para el DJ, desactivado por defecto y configurado en el cliente por mundo. Requiere un servicio MR Deck Pro instalado por separado en la red privada (no incluido en el módulo). El modo automático usa el puente del ordenador en loopback; se puede especificar una URL privada del panel y del enlace. No contiene direcciones de una instalación concreta ni credenciales.

The beta adds an optional **Development options** menu for the GM, disabled by default and stored locally per world. It requires a separately installed private MR Deck Pro companion service (not bundled). Automatic mode uses the computer's loopback bridge; private panel and bridge addresses are configurable. No installation-specific addresses or secrets are included.
