## 0.19.4 — MR Deck Pro experimental: interruptores sincronizados

- ES: lectura de escena, música de escena e imágenes funcionan como interruptores; el estado real de la ventana/página, audio y baldosa gobierna la iluminación. Los motivos y FX continúan siendo independientes; apagar música no interrumpe los efectos. Pulsadores antiguos compatibles.
- EN: read scene, scene music and images now support synchronized toggles; actual sheet/page, track and tile state drives the active indicators. Stopping music preserves sound effects. Legacy actions remain compatible.

## 0.19.3 — MR Deck Pro experimental: mezclador independiente

- ES: nivel general, música y efectos por separado, sincronizados con la barra de MR Dirección. Los ajustes y macros antiguos siguen controlando música; los FX conservan su ganancia original.
- EN: independent master/music/effects faders, synchronized with MR Dirección. Legacy settings and macros keep controlling music, FX retain their authored gain.
- Sin dependencias del panel privado ni credenciales. / No private panel or credentials.

## 0.19.2 — MR Deck Pro experimental, revisión de mesa

- ES: sincroniza todas las escenas visibles, aunque no estén en la navegación; conserva carpetas, orden de configuración y divisiones de motivos de la barra. Filtra los motivos por escena. Mejora la frecuencia de respuesta y confirma errores de ejecución. Permite vista previa DJ, lectura y cambio de escena.
- EN: synchronizes visible scenes even outside the navigation bar, preserving folders, scene order and motif groups; filters motifs per scene. Faster polling and execution error feedback. GM preview, read and scene switching.
- Requiere el panel/puente experimental compatible; no incluye el panel privado ni credenciales. / Requires the compatible experimental companion; no private panel or credentials included.

## 0.19.1 — MR Deck Pro experimental (pre-release)

- Nuevo menú de desarrollo, exclusivo para DJ, y activación local por mundo, desactivada por defecto. / New GM-only development menu and per-world client-side opt-in.
- Enlace con un servicio privado MR Deck Pro configurado externamente, con opciones de vinculación, estado y desconexión. / Connect to a separately configured private companion service with pairing, status and disconnect.
- No se incluyen credenciales ni infraestructura de una instalación determinada. / No credentials or installation-specific infrastructure are bundled.

# Cambios · Changelog

## 0.19.0 (2026-12-23)
- **Divisiones de motivos:** con muchos motivos puedes repartirlos en divisiones propias (los pejotas, los ánimos de la partida, lugares… lo que quieras). En el menú **Motivos** de la barra: **Crear división**, arrastrar cada motivo a su sitio (delante o detrás de otro, o al hueco de una división), arrastrar la cabecera para cambiar el orden de las divisiones, y el lápiz y la × para renombrarlas o quitarlas (sus motivos no se borran: pasan arriba, sin división). Las divisiones se pliegan con un clic. En el editor (pestaña Global) se hace lo mismo con el asa ⠿ y con un desplegable de división en cada motivo. Probado en v13 y v14.
- **Motif sections:** with many motifs you can split them into your own sections (the PCs, the world's moods, places… anything you like). In the bar's **Motifs** menu: **Create section**, drag each motif into place (before or after another, or into a section's empty space), drag a header to reorder sections, and use the pencil and × to rename or remove them (their motifs are not deleted: they move to the top, with no section). Sections fold with a click. The editor (Global tab) does the same with the ⠿ handle and a section dropdown on each motif. Tested on v13 and v14.

## 0.18.4 (2026-12-19)
- **Sin parpadeo al acabar el fundido:** con figuras de vídeo, al terminar el fundido entre ánimos la ficha desaparecía un instante y volvía en otra postura. Foundry la vuelve a dibujar con una copia nueva del vídeo, que tarda en cargar y arrancaba en un punto al azar. Ahora una imagen fija de la postura nueva ocupa su sitio mientras tanto, y el vídeo sigue desde el fotograma con el que acabó el fundido. Probado en v13 y v14.
- **No more flicker at the end of the fade:** with video figures, when the mood crossfade ended the token vanished for a moment and came back in another pose. Foundry redraws it with a fresh copy of the video, which takes time to load and started at a random point. Now a still image of the new pose holds its place meanwhile, and the video carries on from the frame the fade ended on. Tested on v13 and v14.

## 0.18.3 (2026-12-19)
- **Fundido al cambiar de ánimo:** la imagen vieja se funde con la nueva en algo menos de un segundo, en lugar de cambiar de golpe. Si la nueva pose tiene los pies en otro sitio, la figura se recoloca durante el fundido. Vale igual desde el menú Ánimos, desde el menú del token y desde la API, y toda la mesa lo ve. Probado en v13 y v14.
- **Crossfade on mood change:** the old image fades into the new one in a little under a second instead of switching abruptly. If the new pose has its feet elsewhere, the figure is repositioned during the fade. It works the same from the Moods menu, the token menu and the API, and the whole table sees it. Tested on v13 and v14.

## 0.18.2 (2026-12-19)
- **Menú «Ánimos» en la barra:** el máster cambia el ánimo de varias figuras con un clic. Elige **Seleccionados** o **Toda la escena** y pulsa un ánimo: cambian todas las que tienen esa variante (cada botón dice cuántas, y el ánimo que llevan todas sale marcado). En el mismo menú está **Pausar animación / Reanudar** para los tokens de vídeo elegidos (con «Toda la escena», también para los que se coloquen después) y **Pausar en todas las escenas**. La pausa de vídeo sale del menú Figuras y pasa aquí. Probado en v13 y v14.
- **“Moods” menu in the bar:** the GM changes the mood of several figures with one click. Choose **Selected** or **Whole scene** and click a mood: every token with that variant changes (each button shows how many, and the mood they all wear is highlighted). The same menu has **Pause animation / Resume** for the chosen video tokens (with “Whole scene”, tokens placed later too) and **Pause in every scene**. Video pause moves here from the Figures menu. Tested on v13 and v14.

## 0.18.1 (2026-12-19)
- **Alejar la escena:** en las escenas con Dirección, la rueda del ratón aleja ahora hasta un 35 % del tamaño que llena la pantalla. Antes, en las escenas sin margen (las de imagen), Foundry no dejaba alejar más allá de la pantalla completa. «Ajustar pantalla» sigue devolviéndola a pantalla completa.
- Probado en v13 y v14 con *MR · El Trono de la Sed*.
- **Zoom out of a scene:** on Dirección scenes the mouse wheel now zooms out to 35 % of the size that fills the screen. Before, on scenes without padding (image scenes), Foundry would not zoom out past full screen. “Fit screen” still brings it back to full screen.
- Tested on v13 and v14 with *MR · El Trono de la Sed*.

## 0.18.0 (2026-12-18)
- **Suelo pisable:** cada escena puede marcar con polígonos (`stage.walk`) dónde se puede estar de pie. Si sueltas o arrastras una figura sobre un muro, una columna o el vacío, sus pies bajan al borde del suelo más cercano en lugar de quedarse flotando. La pestaña Perspectiva lo dibuja en verde discontinuo.
- **Escaleras y tarimas con su altura:** un plano elevado puede llevar una altura fija de figura (`h`) en vez de una escala; sirve para escaleras, gradas y estrados que quedan a la altura de los ojos, donde la escala del suelo hacía las figuras diminutas. Los planos admiten ahora escala negativa (por encima de la cámara), hasta 16 por escena y polígonos de 3 a 32 puntos.
- Probado en v13 y v14 con *MR · El Trono de la Sed*.
- **Walkable floor:** each scene can mark where people can stand with polygons (`stage.walk`). If you drop or drag a figure onto a wall, a column or empty space, its feet move down to the nearest edge of the floor instead of floating. The Perspective tab draws it as a dashed green outline.
- **Stairs and platforms with their own height:** a raised plane can carry a fixed figure height (`h`) instead of a scale, for stairs, tiers and daises at eye level, where the floor scale made figures tiny. Planes now accept a negative scale (above the camera), up to 16 per scene and polygons of 3 to 32 points.
- Tested on v13 and v14 with *MR · El Trono de la Sed*.

## 0.17.5 (2026-12-18)
- **Pausar los tokens animados de una escena o de todas:** en la barra, menú **Figuras › Tokens animados**, el máster tiene «Pausar los de esta escena» y «Pausar todos» (y sus «Reanudar»). Quedan como imagen fija para toda la mesa, también los que se coloquen después. Uno solo se sigue pausando o reanudando desde su menú (clic derecho), aunque la escena esté pausada; al pausar o reanudar la escena entera, o todas, se quitan esas excepciones. Para macros: `api.pauseSceneVideos()` y `api.pauseAllVideos()` (sin valor alternan; `true` o `false` fijan). Probado en v13 y v14.
- **Pause a scene's animated tokens, or all of them:** in the bar's **Figures › Animated tokens** menu the GM has “Pause this scene's” and “Pause all” (and their “Resume”). They become a still image for the whole table, including tokens placed later. A single one can still be paused or resumed from its menu (right click), even if the scene is paused; pausing or resuming the whole scene, or all scenes, clears those exceptions. For macros: `api.pauseSceneVideos()` and `api.pauseAllVideos()` (no value toggles; `true` or `false` sets). Tested on v13 and v14.

## 0.17.4 (2026-12-18)
- **Pausar los tokens animados:** si el token es un vídeo (WebM, MP4…), su menú (clic derecho) tiene un botón para pausarlo y que quede como imagen fija, y para reanudarlo. Lo puede usar el máster con cualquier token y cada jugador con los suyos; se guarda en el token, así que toda la mesa lo ve igual y sigue quieto al recargar. La pausa se mantiene al cambiar de ánimo: si el nuevo ánimo también es un vídeo, sale quieto. Para macros: `game.modules.get('mr-direccion').api.pauseVideo()` alterna los tokens seleccionados (`pauseVideo(true)` o `pauseVideo(false)` fija el estado). Probado en v13 y v14.
- **Pause animated tokens:** if the token is a video (WebM, MP4…), its menu (right click) has a button to pause it as a still image, and to resume it. The GM can use it on any token and each player on their own; it is stored on the token, so the whole table sees the same and it stays still after reloading. The pause is kept when the mood changes: if the new mood is also a video, it shows still. For macros: `game.modules.get('mr-direccion').api.pauseVideo()` toggles the selected tokens (`pauseVideo(true)` or `pauseVideo(false)` sets the state). Tested on v13 and v14.

## 0.17.3 (2026-12-18)
- **Los tokens WebM salen a su tamaño:** Dirección mide también el primer fotograma de los vídeos (pies y parte visible), así que un ánimo animado se ve igual de grande que la imagen fija en vez de un 9 % mayor. Probado en v13 y v14.
- **WebM tokens keep their size:** Dirección now measures the first frame of videos too (feet and visible part), so an animated mood looks as large as the still image instead of 9% bigger. Tested on v13 and v14.

## 0.17.2 (2026-12-18)
- **Ánimos con tokens animados (WebM):** el selector de variantes muestra también los vídeos, y la tabla de variantes los enseña moviéndose (sin sonido). Al cambiar de ánimo, el token del lienzo pasa a reproducir el vídeo. Probado en v13 y v14.
- **Moods with animated tokens (WebM):** the variant picker now lists videos too, and the variants table shows them playing (muted). When the mood changes, the canvas token plays the video. Tested on v13 and v14.

## 0.17.1 (2026-12-18)
- **El menú de ánimos del token ya responde:** la lista se abría pero los clics la atravesaban y el token no cambiaba. Ahora el máster cambia el ánimo de cualquier figura y cada jugador, el de las suyas. Probado en v13 y v14.
- Capturas y GIF nuevos en el README con *MR- El Reinado del Terror*: la ventana con los seis investigadores, el ánimo de la escena y Thierry Renault pasando por todos sus ánimos.
- **The token mood menu works again:** the list opened but clicks went through it and the token didn't change. Now the GM changes any figure's mood and each player changes their own. Tested on v13 and v14.
- New README captures and GIF with *MR- El Reinado del Terror*: the window with the six investigators, the scene mood and Thierry Renault going through all his moods.

## 0.17.0 (2026-12-17)
- **Ventana «Variantes de ánimo»:** todos los personajes y sus variantes en una tabla, una fila por personaje y una columna por ánimo. Pulsas una casilla para elegir la imagen y la quitas con la ×. Tiene búsqueda y filtros: con variantes, incompletos (alguna pero no todas) o todos, y por tipo de actor. Un personaje no tiene que tener todos los ánimos. Se abre desde un botón en la pestaña **Actores**, desde el menú de la barra, desde el editor (Global), desde el menú ⋮ de la ficha y desde el menú del token, que ya la abren centrada en ese personaje.
- **Menús de la barra por delante:** al usar la barra o el panel de marcadores, pasan por delante de las fichas y demás ventanas abiertas, en lugar de quedar detrás.
- **Hitos y relojes del editor, más legibles:** cada hito ocupa una línea (en dos columnas si hay sitio) y cada reloj es una tarjeta con sus casillas, «Visible» y «Avisar» en línea, y las frases a todo el ancho, con letra normal y altura según el texto («3 de 10 casillas»).
- **“Mood variants” window:** every character and their variants in one table, one row per character and one column per mood. Click a cell to pick the image and remove it with the ×. Search and filters: with variants, incomplete (some but not all) or all, and by actor type. A character doesn't need every mood. It opens from a button in the **Actors** tab, the bar menu, the editor (Global), the sheet ⋮ menu and the token menu, which now open it focused on that character.
- **Bar menus in front:** when you use the bar or the markers panel, they come in front of sheets and other open windows instead of staying behind.
- **Editor milestones and clocks, easier to read:** each milestone takes one line (two columns when there is room) and each clock is a card with its segments, “Visible” and “Announce” inline, and full-width lines in the normal font, sized to the text (“3 of 10 segments”).

## 0.16.1 (2026-12-17)
- **Variantes desde la ficha del actor:** el máster las pone en el menú ⋮ de la cabecera de la ficha › **Variantes…**, sin colocar antes el token. En la ficha de un token sin vincular se guardan en el actor del mundo, como desde el token.
- El README explica en tres pasos dónde se ponen las imágenes, la lista de ánimos y el ánimo de cada escena.
- **Variants from the actor sheet:** the GM sets them in the sheet header ⋮ menu › **Variants…**, without placing the token first. In an unlinked token's sheet they are stored on the world actor, as from the token.
- The README explains in three steps where images, the mood list and each scene's mood are set.

## 0.16.0 (2026-12-16)
- **Ánimos de las figuras.** El máster prepara variantes de cada personaje (Asustado, Combate, Investigación, Herido, Alegre…) desde el menú del token: clic derecho › máscaras › **Variantes…**, una imagen por ánimo. Los jugadores cambian el ánimo de su figura con un clic desde ese mismo menú; solo ven los ánimos que tienen imagen. La lista de ánimos se edita por partida en el editor, pestaña Global (añadir, renombrar, cambiar el icono o quitar).
- **Ánimo por escena:** en el editor, «Ánimo al mostrar» hace que las figuras con esa variante cambien al mostrar la escena o al colocarlas. Los jugadores pueden cambiarlo después.
- Al cambiar de imagen, la figura conserva la posición de los pies y la altura visible, aunque la variante esté encuadrada de otra forma; con perspectiva, toma además el tamaño que le toca por la profundidad.
- Para macros: `game.modules.get('mr-direccion').api.setMood('combate')` cambia los tokens seleccionados.
- **Figure moods.** The GM prepares variants of each character (Scared, Combat, Investigation, Wounded, Cheerful…) from the token menu: right click › masks › **Variants…**, one image per mood. Players switch their figure's mood with one click from that same menu; they only see moods that have an image. The mood list is edited per world in the editor's Global tab (add, rename, change the icon or remove).
- **Mood per scene:** in the editor, “Mood when shown” makes figures with that variant switch when the scene is shown or when they are placed. Players can switch it afterwards.
- When the image changes, the figure keeps its feet position and visible height even if the variant is framed differently; with perspective it also takes the size its depth calls for.
- For macros: `game.modules.get('mr-direccion').api.setMood('combate')` switches the selected tokens.

## 0.15.1 (2026-12-12)
- **Corregido en Foundry v14:** «Instalar ejemplo» creaba sus tres escenas sin imagen de fondo. Si ya lo instalaste así, pulsa **Instalar ejemplo** otra vez y se reparan sin duplicarse.
- **Fixed on Foundry v14:** “Install example” created its three scenes without a background image. If you already installed it that way, press **Install example** again and they are repaired without duplicates.

## 0.15.0 (2026-12-11)
- **Estatura por figura.** Un enano, un mediano, un niño, una zorra o un gigante ya no salen con la altura de una persona: la bandera `mr-direccion.stature` del actor (o del token) multiplica su tamaño por la perspectiva (enano 0,75, mediano 0,6, gigante 2; sin bandera, 1). Vale al colocar el reparto, al soltar una ficha, al moverla y en la barra de tamaño. Los módulos de aventura la ponen al crear sus actores.
- **Corregido:** el primer movimiento de una figura tras cargar la escena podía dejarla un poco más grande o más pequeña (se calculaba con las medidas estándar antes de medir su imagen). Ahora espera a medirla.
- **Per-figure stature.** A dwarf, a halfling, a child, a fox or a giant no longer gets a person’s height: the actor’s (or token’s) `mr-direccion.stature` flag multiplies its perspective size (dwarf 0.75, halfling 0.6, giant 2; no flag, 1). It applies when placing the cast, dropping a token, moving it and with the size bar. Adventure modules set it when they create their actors.
- **Fixed:** a figure’s first move after loading the scene could leave it slightly too big or too small (sized with the default metrics before its image was measured). It now waits for the measurement.

## 0.14.0 (2026-12-07)
- **Escenas organizadas como en Foundry, con actos plegables:** el menú de escenas de la barra copia el árbol de carpetas de escenas de Foundry. Cada carpeta de primer nivel es un **acto** plegable que lleva primero sus escenas sueltas y después sus subcarpetas, también plegables. Antes, la carpeta de primer nivel salía dos veces (sus escenas sueltas arriba y sus subcarpetas abajo) y no se podía plegar. Para reorganizar, basta con mover carpetas en la pestaña Escenas de Foundry. El buscador también encuentra por nombre de carpeta y funciona a cualquier profundidad.
- **Corregido:** en el editor, al filtrar escenas, elegir una y borrar el texto, la lista no volvía a mostrarlas todas hasta cerrar el editor.
- **Grupos de imágenes:** cada imagen de escena puede llevar un **grupo** («Mapas», «Pistas», «Portadas»…). En la barra, cada grupo sale plegado aparte y se abre solo si tiene una imagen puesta. Al elegirlas en el explorador, el grupo es el nombre de su carpeta.
- **Manual paso a paso en PDF**, en español y en inglés (`docs/manual/`): índice con enlaces, marcadores del PDF, pasos numerados con capturas, preguntas frecuentes y un índice de **palabras clave** que lleva directo a cada tema. Se regenera con `tools/manual/build.py`.
- **Scenes organised as in Foundry, with collapsible acts:** the bar’s scene menu mirrors Foundry’s scene folder tree. Every top-level folder is a collapsible **act** holding first its loose scenes, then its subfolders, also collapsible. Before, the top-level folder appeared twice (its loose scenes above, its subfolders below) and could not be folded. To reorganise, just move folders in Foundry’s Scenes tab. The search also matches folder names and works at any depth.
- **Fixed:** in the editor, after filtering scenes, picking one and clearing the text, the list did not show them all again until the editor was closed.
- **Image groups:** each scene image can have a **group** (“Maps”, “Clues”, “Covers”…). In the bar, each group is folded separately and opens on its own when one of its images is on screen. When chosen in the file browser, the group is the folder name.
- **Step-by-step PDF guide** in Spanish and English (`docs/manual/`): linked contents, PDF bookmarks, numbered steps with screenshots, FAQ and a **keyword** index that jumps straight to each topic. Rebuilt with `tools/manual/build.py`.

## 0.13.1 (2026-12-05)
- **Verificado en Foundry v14.** Comprobado en v14 y declarado en el manifiesto (`verified: 14`): Foundry ya no lo marca como no verificado.
- **Verified on Foundry v14.** Checked on v14 and declared in the manifest (`verified: 14`): Foundry no longer flags it as unverified.

## 0.13.0 (2026-12-03)
- **El cuadro de selección ya no crece con la figura.** Al colocar, redimensionar o mover una figura por la perspectiva, su ficha conserva un cuadro de una casilla (o menor, si la figura es más pequeña) con la línea de los pies en su borde de abajo, y el tamaño va en la escala de la imagen. Las figuras se ven igual de grandes, pero se seleccionan y se arrastran por los pies, sin cuadros enormes que tapan la escena. Las fichas que ya estaban se pasan al nuevo modo la próxima vez que se muevan o se redimensionen; el volteo horizontal de la imagen se conserva.
- **The selection box no longer grows with the figure.** When a figure is placed, resized or moved along the perspective, its token keeps a one-square box (or smaller, if the figure is smaller) with the feet line on its bottom edge, and the size goes into the image scale. Figures look just as big, but you select and drag them by the feet, with no huge boxes covering the scene. Tokens already on the scene switch to the new mode the next time they are moved or resized; a horizontally flipped image stays flipped.

## 0.12.0 (2026-11-27)
- **Imágenes desde el explorador de archivos de Foundry, varias de golpe:** en el editor, junto a la zona de arrastre de Imágenes, el botón «Elegir en el explorador de archivos» abre el explorador nativo. Cada clic marca o desmarca una imagen, «Todas las de la carpeta» marca la carpeta entera y lo marcado se conserva al cambiar de carpeta. «Vincular N a la escena» las añade todas de una vez, sin repetir las que ya estaban. El explorador se abre en la carpeta de la última imagen añadida.
- **Images from Foundry’s file browser, several at once:** in the editor, next to the Images drop zone, the “Choose in the file browser” button opens the native browser. Each click ticks or unticks an image, “Whole folder” ticks the whole folder and what you ticked is kept when you change folder. “Link N to the scene” adds them all at once, skipping the ones already there. The browser opens in the folder of the last image added.

## 0.11.0 (2026-11-27)
- **Imágenes de escena** (idea de Luvero): para lo que pasa en una escena y no merece una escena propia. En el editor, cada escena tiene su lista de **Imágenes**, que se vinculan como los personajes: páginas de imagen, diarios, actores o archivos, cada una con su posición por defecto. En la barra, el botón de imagen las lista con **cinco recuadros**, centro y los cuatro cuadrantes: un clic pone la imagen en ese sitio de la pantalla como **baldosa** que ven todos, otro recuadro la mueve y el nombre la quita o la vuelve a poner. La baldosa queda seleccionada para **estirarla por las esquinas** al momento. «Quitar todas» limpia la escena.
- **Scene images** (Luvero’s idea): for what happens in a scene that doesn’t deserve a scene of its own. In the editor each scene has its **Images** list, linked like the characters: image pages, journals, actors or files, each with its default position. In the bar, the image button lists them with **five squares**, centre and the four quadrants: one click puts the image at that spot of the screen as a **tile** everyone sees, another square moves it and the name removes it or puts it back. The tile stays selected so you can **stretch it by the corners** right away. “Remove all” clears the scene.

## 0.10.0 (2026-11-20)
- **Todos los métodos de calibración en la pestaña Perspectiva, con un selector.** Seis métodos: **rectángulo de suelo** (recomendado), **pasillo o calle** (punto de fuga), **dos personas**, **objeto de medida conocida**, **a mano** y **sin perspectiva**. Cada uno dice para qué sirve y trae sus pasos numerados de uso, y solo muestra sus herramientas. Las escenas guardadas antes conservan su método.
- **Funciona igual con todos:** resultado en vivo (horizonte, escala y lo que mide una persona en primer plano), **silueta de prueba** que sigue al cursor, **ajuste fino del tamaño** (50–200 %), **puntos de colocación** y **planos elevados** (tarimas, balcones, escaleras), que ya no dependen del método y se recalculan al cambiar el horizonte. Sin puntos de colocación, las figuras se reparten solas siguiendo la perspectiva.
- Las siluetas del método «dos personas» se guardan con la escena; elegir «suelo» o «dos personas» en una escena sin calibrar deja ya una escala de partida.
- Corregido: una figura colocada sobre un plano elevado salía con la escala del suelo hasta que se movía.
- **Every calibration method in the Perspective tab, with a picker.** Six methods: **floor rectangle** (recommended), **corridor or street** (vanishing point), **two people**, **object of known size**, **by hand** and **no perspective**. Each one says what it is for and brings its numbered steps, and only shows its own tools. Scenes saved before keep their method.
- **Works the same with all of them:** live result (horizon, scale and how tall a person in the foreground is), a **test silhouette** that follows the cursor, **fine size adjustment** (50–200 %), **placement points** and **raised planes** (platforms, balconies, stairs), which no longer depend on the method and are recomputed when the horizon changes. With no placement points, figures spread out on their own following the perspective.
- The “two people” silhouettes are saved with the scene; choosing “floor” or “two people” in an uncalibrated scene already leaves a starting scale.
- Fixed: a figure placed on a raised plane got the floor’s scale until it was moved.

## 0.9.0 (2026-11-20)
- **Calibrar sin fichas: «Marcar suelo».** Sustituye al botón «Calibrar con las fichas seleccionadas» (había que colocar fichas antes y el resultado dependía de su arte y de dónde las pusieras). En la pestaña Perspectiva, arrastra las 4 esquinas hasta cubrir un rectángulo real del suelo (una baldosa, una alfombra, una mesa, el pasillo…) y escribe cuánto mide de ancho su borde de abajo: el módulo saca solo el horizonte y la escala, en vivo, con los lados prolongados hasta la línea de horizonte para que veas si cuadran. Funciona de frente y en esquina (dos puntos de fuga) y admite horizontes fuera de la imagen. Sin tocarlo no cambia nada.
- **Planos elevados** (tarimas, balcones, escaleras): añade un plano con su propio rectángulo y medida; las figuras que pisan ese rectángulo usan su propia escala. Se reajustan si cambias el horizonte del suelo.
- Avisos claros si el rectángulo no vale (lados paralelos, dos puntos de fuga a distinta altura, orientación invertida, medida absurda). La silueta fantasma también sigue al cursor con esta calibración. «Calibrar con siluetas» se mantiene.
- **Calibrate without tokens: “Mark the floor”.** It replaces the “Calibrate with the selected tokens” button (you had to place tokens first and the result depended on their art and where you put them). In the Perspective tab, drag the 4 corners to cover a real rectangle on the floor (a tile, a rug, a table, the corridor…) and type how wide its bottom edge is: the module works out the horizon and scale on its own, live, with the sides extended to the horizon line so you can see whether they fit. It works head-on and from a corner (two vanishing points) and accepts horizons outside the image. Left untouched, it changes nothing.
- **Raised planes** (platforms, balconies, stairs): add a plane with its own rectangle and measure; figures standing on that rectangle use its own scale. They are recomputed if you change the floor's horizon.
- Clear warnings when the rectangle is not valid (parallel sides, two vanishing points at different heights, inverted orientation, absurd measure). The ghost silhouette also follows the cursor with this calibration. “Calibrate with silhouettes” stays.

## 0.8.0 (2026-11-17)
- **Ventanas para cualquier pantalla** (estándar de la casa, probado antes en MR- Eat the Reich): el editor, el selector de sonido y los diálogos se escalan en proporción a la pantalla (referencia 1920×950; en pantallas menores, además, con un 8 % de aire) y nunca se salen. Lo que no cabe se desplaza por dentro y los botones de los diálogos quedan fijos y a la vista. En un 1440×780 el editor pasa de ocupar 780 px a un 69 % del alto.
- **Ajuste «Tamaño de las ventanas (%)»** (de este navegador): 0 = automático; otro valor fija la escala (50–150 %).
- Los diálogos del módulo ya se pueden redimensionar. Verificado en nueve pantallas (de 1024×640 a 2560×1300) en Foundry 13.351; sin probar en v14.
- **Windows for any screen** (house standard, first proven in MR- Eat the Reich): the editor, the sound picker and the dialogs scale in proportion to the screen (reference 1920×950; on smaller screens, with an extra 8 % of breathing room) and never spill out. Whatever doesn't fit scrolls inside, and dialog buttons stay pinned and visible. On a 1440×780 the editor goes from filling 780 px to 69 % of the height.
- **“Window size (%)” setting** (per browser): 0 = automatic; any other value fixes the scale (50–150 %).
- The module's dialogs are now resizable. Checked on nine screens (1024×640 to 2560×1300) in Foundry 13.351; not tested on v14.

## 0.7.0 (2026-11-16)
- **Calibrar con siluetas, desde el editor:** en la pestaña Perspectiva (modo Horizonte), el botón **Calibrar con siluetas** pone dos siluetas de persona sobre la imagen. Arrastra cada una a un sitio donde se pise (una cerca y otra lejos) y estira su cabeza hasta la altura que tendría una persona ahí, fijándote en puertas, mesas o barandillas: el **horizonte y la escala se calculan en vivo** y se guardan al soltar, aunque el horizonte caiga fuera de la imagen. Sin tocarlas, las siluetas parten de la perspectiva actual y no cambian nada.
- **Silueta fantasma:** una silueta tenue sigue al cursor por la imagen y muestra el tamaño que tendría una persona en cada punto, para comprobar la perspectiva antes de cerrar el editor. Si las dos siluetas están a la misma profundidad o la de delante es menor, avisa y no guarda.
- La etiqueta del horizonte ya no dice «(0–1)» (admite de −3 a 1,5) y la línea de apoyo muestra la escala calibrada.
- **Calibrate with silhouettes, from the editor:** in the Perspective tab (Horizon mode), the **Calibrate with silhouettes** button puts two person silhouettes on the image. Drag each one to a spot where someone could stand (one near, one far) and stretch its head to the height a person would have there, looking at doors, tables or railings: the **horizon and scale are computed live** and saved on release, even if the horizon falls outside the image. Left untouched, the silhouettes start from the current perspective and change nothing.
- **Ghost silhouette:** a faint silhouette follows the cursor over the image and shows the size a person would have at each point, so you can check the perspective before closing the editor. If the two silhouettes are at the same depth or the front one is smaller, it warns and does not save.
- The horizon label no longer says “(0–1)” (it accepts −3 to 1.5) and the anchor height lines show the calibrated scale.

## 0.6.0 (2026-11-16)
- **Medidas reales de cada ficha:** el módulo suponía el mismo margen bajo los pies y la misma parte visible para todas las figuras; ahora lee la transparencia de cada imagen y apoya los pies exactamente en el punto marcado, con la altura de persona prevista. En las fichas de las aventuras el error anterior era de un 8–12 % de altura y de unos 6–23 px en los pies.
- **Orden por profundidad:** la figura con los pies más abajo (más cerca) se pinta delante de las del fondo, al colocar y al arrastrar.
- **Horizonte fuera de la imagen:** el horizonte y el punto de fuga pueden estar por encima o por debajo del cuadro (de −3 a 1,5), como en las vistas en picado, donde antes la figura se quedaba en el mínimo. El editor avisa de que no se ve pero se usa.
- **Calibrar con fichas seleccionadas:** nuevo botón en el menú Figuras. Pon 1 o 2 fichas al tamaño que quieres en su sitio y pulsa: con dos (la de delante, mayor) se deducen el horizonte y la escala de la escena sin abrir el editor; con una se conserva el horizonte y se ajusta la escala. Avisa si seleccionas otro número, si están a la misma profundidad o si la de delante es menor. «Quitar calibración» en el editor.
- Las escenas y paquetes anteriores siguen igual; `stage.k` es opcional y el esquema sigue en la versión 1.
- **Real measures per token:** the module assumed the same margin under the feet and the same visible part for every figure; it now reads each image's transparency and plants the feet exactly on the marked point, with the expected person height. On the adventures' tokens the previous error was 8–12 % of height and about 6–23 px at the feet.
- **Depth order:** the figure with its feet lowest (nearest) is drawn in front of those at the back, when placing and when dragging.
- **Horizon outside the image:** the horizon and the vanishing point can lie above or below the frame (−3 to 1.5), as in high-angle views, where figures used to stay at the minimum. The editor notes that it is not visible but is used.
- **Calibrate with the selected tokens:** new button in the Figures menu. Set 1 or 2 tokens to the size you want where they stand and press: with two (the front one, bigger) the scene's horizon and scale are worked out without opening the editor; with one the horizon is kept and the scale adjusted. It warns if you select another number, if they are at the same depth or if the front one is smaller. “Clear calibration” in the editor.
- Existing scenes and packs work as before; `stage.k` is optional and the schema stays at version 1.

## 0.5.1 (2026-11-12)
- **Ejemplo fotográfico con licencias verificables:** se sustituyen los nueve WEBP de la Posada (tres escenas, tres miniaturas y tres tokens) por fotografías humanas de Wikimedia Commons con licencias CC BY / CC BY-SA y créditos completos.
- **Compatibilidad intacta:** las rutas, los actores, los diarios, el audio y las funciones de la barra permanecen sin cambios. Sigue siendo válido para cualquier sistema y mundo de Foundry v13.
- **Créditos transparentes:** autores, enlaces y licencias de los recursos visuales en `examples/posada/ASSET_CREDITS.md` y `ASSET_SOURCES.json`; aclaración de la licencia MIT del código.

## 0.5.0 (2026-11-03)
- **Altavoz de relojes:** cuando el GM avanza un reloj que lo tiene activado (el botón del altavoz en el panel, o la casilla «Avisar a la mesa al avanzar» en el editor), a **todos los jugadores** les sale un aviso con el **título del reloj**, sus casillas y, debajo, una **frase de sabor** opcional. Funciona también con relojes ocultos: la mesa se entera del movimiento sin ver el reloj. Las frases se preparan en el editor (una por casilla, en orden; con una sola línea se usa siempre) y **Mayús + clic** en una casilla permite escribir una frase al momento aunque el reloj no avise. Solo avisa al subir, no al retroceder; al completarse sale como «¡Reloj completo!».
- **Relojes públicos:** cada reloj puede hacerse visible para los jugadores (el ojo del panel o «Visible para los jugadores» en el editor); verán sus casillas siempre, sin poder tocarlas. Por defecto siguen siendo solo del GM.
- **Hitos públicos o secretos, uno a uno:** cada hito se revela a la mesa al lograrse (como hasta ahora) o se queda secreto. Un hito secreto no aparece a los jugadores, no cuenta en su contador y no les avisa; al GM le avisa marcado como «secreto». El ojo del panel permite cambiarlo en cualquier momento.
- El panel y el editor son más claros: los botones de ojo y altavoz van en cada reloj, el ojo en cada hito y los campos nuevos están en la pestaña Global. El aviso del GM aparece bajo su barra para no taparla.
- **Clock loudspeaker:** when the GM advances a clock that has it turned on (the loudspeaker button in the panel, or “Tell the table when it advances” in the editor), **every player** gets an announcement with the **clock's title**, its segments and, underneath, an optional **flavour line**. It also works with hidden clocks: the table learns of the move without seeing the clock. Lines are prepared in the editor (one per segment, in order; a single line is always used) and **Shift + click** on a segment lets you write a line on the spot even if the clock does not announce. It only announces when going up, not back; when completed it reads “Clock complete!”.
- **Public clocks:** each clock can be made visible to players (the eye in the panel or “Visible to players” in the editor); they always see its segments but cannot touch them. They stay GM-only by default.
- **Public or secret milestones, one by one:** each milestone is revealed to the table when achieved (as before) or stays secret. A secret milestone does not appear to players, does not count in their counter and does not notify them; the GM gets the notice tagged “secret”. The eye in the panel changes it at any time.
- The panel and editor are clearer: eye and loudspeaker buttons sit on each clock, the eye on each milestone, and the new fields are in the Global tab. The GM's announcement appears under their bar so it does not cover it.

## 0.4.0 (2026-11-01)
- **Rectángulo de salida (perspectiva como en un dibujo):** en el modo *Punto de fuga* ahora lo primero que marcas es el **rectángulo donde acaba la perspectiva** (el fondo de un pasillo, el final de una calle). El editor dibuja las **cuatro líneas, desde cada esquina de la imagen hasta su esquina del rectángulo** (también las de arriba), una malla de suelo, techo y paredes entre ambos y la prolongación hasta el punto de fuga. Esas líneas **fijan el punto de fuga** —y con él el horizonte y la escala de las figuras—; si el rectángulo no es exacto, se toma el punto más cercano a las cuatro líneas. Arrastra las esquinas para ajustarlo.
- La altura real del rectángulo (techo ≈ 2,7 m; puerta ≈ 2,1 m) calibra la escala: una persona de 1,75 m junto a su base mide justo lo que le toca.
- Sin rectángulo sigue funcionando el punto de fuga colocado a mano, y el modo *Horizonte* conserva el rectángulo como referencia de escala (por ejemplo, sobre una puerta). Las configuraciones anteriores siguen igual.
- **Exit rectangle (perspective as in a drawing):** in *Vanishing point* mode the first thing you now mark is the **rectangle where the perspective ends** (the end of a corridor, the end of a street). The editor draws the **four lines, from each corner of the image to its corner of the rectangle** (the top ones too), a floor/ceiling/wall grid between them and the extension to the vanishing point. Those lines **fix the vanishing point** —and with it the horizon and the figures' scale—; if the rectangle is not exact, the point closest to the four lines is used. Drag the corners to adjust it.
- The rectangle's real height (ceiling ≈ 2.7 m; door ≈ 2.1 m) calibrates the scale: a 1.75 m person at its base is exactly as tall as they should be.
- Without a rectangle the hand-placed vanishing point still works, and *Horizon* mode keeps the rectangle as a scale reference (e.g. over a door). Existing configurations stay as they were.

## 0.3.0 (2026-11-01)
- **Referencia de escala:** en la pestaña Perspectiva puedes dibujar un **rectángulo sobre la puerta del fondo** (o una mesa, una columna…) e indicar su altura real (una puerta mide unos 2,1 m). Una persona de 1,75 m junto a su base mide justo lo que le toca, así que las figuras salen a su **escala real** en lugar de depender de un tamaño a ojo. Las líneas blancas de los puntos de apoyo muestran esa altura. Funciona con horizonte y con punto de fuga; el tamaño 360 de la barra equivale a esta escala.
- El botón **Horizonte a los ojos** coloca la línea del horizonte (o la altura del punto de fuga) a la altura de los ojos medida sobre el rectángulo. Las esquinas del rectángulo se arrastran.
- El editor es más compacto: los tres modos son una fila de botones (la descripción pasa a tooltip), modo y referencia comparten una barra de herramientas y la ventana es algo más alta.
- Sin referencia todo funciona exactamente igual que antes. El esquema de paquete sigue en la versión 1: `stage.ref` y `stage.refM` son opcionales.
- **Scale reference:** in the Perspective tab you can draw a **rectangle over the door at the end** (or a table, a column…) and enter its real height (a door is about 2.1 m). A 1.75 m person at its base is exactly as tall as they should be, so figures come out at their **real scale** instead of depending on a by-eye size. The white lines at the floor points show that height. Works with horizon and vanishing point; size 360 in the bar equals this scale.
- The **Horizon at eye height** button puts the horizon line (or the vanishing point's height) at eye height measured on the rectangle. The rectangle's corners are draggable.
- The editor is more compact: the three modes are a row of buttons (the description is a tooltip), mode and reference share one toolbar and the window is a bit taller.
- Without a reference everything works exactly as before. The pack schema stays at version 1: `stage.ref` and `stage.refM` are optional.

## 0.2.0 (2026-11-01)
- **Perspectiva a elegir por escena:** la pestaña del editor (antes «Suelo y horizonte», ahora **Perspectiva**) ofrece tres modos: **Horizonte** (como hasta ahora), **Punto de fuga** (un punto que arrastras hasta donde convergen las líneas del suelo, por ejemplo el fondo de un pasillo; el editor dibuja los rayos y la línea de horizonte) y **Ninguna** (vista cenital o mapa: las figuras no cambian de tamaño).
- Con punto de fuga y sin puntos de apoyo, **Colocar el reparto** escalona las figuras a distintas profundidades a lo largo de los rayos que salen del punto de fuga; al arrastrar una figura su tamaño se recalcula como siempre.
- Con la cámara a nivel el punto de fuga cae en el horizonte, así que el tamaño depende de su altura (la X no lo cambia); para vistas inclinadas hacia abajo sigue sin haber un modelo propio.
- Las escenas y paquetes anteriores siguen funcionando igual (sin modo = horizonte). El esquema del paquete sigue en la versión 1: `stage.mode` y `stage.vp` son opcionales.
- **Choose the perspective per scene:** the editor tab (formerly “Floor & horizon”, now **Perspective**) offers three modes: **Horizon** (as before), **Vanishing point** (a point you drag to where the floor lines converge, e.g. the end of a corridor; the editor draws the rays and the horizon line) and **None** (top-down view or map: figures do not change size).
- With a vanishing point and no floor anchors, **Place the cast** staggers the figures at different depths along the rays from the vanishing point; dragging a figure still recomputes its size as usual.
- With a level camera the vanishing point lies on the horizon, so size depends on its height (its X does not change it); there is still no dedicated model for downward-tilted views.
- Existing scenes and packs work as before (no mode = horizon). The pack schema stays at version 1: `stage.mode` and `stage.vp` are optional.

## 0.1.9 (2026-11-01)
- **Arreglo grave de rendimiento en el editor:** cada vez que cambiabas de escena o de pestaña en el editor se acumulaban los oyentes de eventos de la ventana, de modo que cada clic rehacía la ventana el doble de veces que el anterior (1, 2, 4, 8, 16…). Tras unas diez escenas el navegador se quedaba bloqueado. Ahora cada clic hace un solo redibujado, sea cual sea el número de escenas o de cambios.
- El buscador del editor filtra la lista en el sitio (sin rehacer la ventana en cada tecla) y el editor recorre las escenas una sola vez por redibujado.
- Menos trabajo en cada fotograma al desplazar el lienzo cuando «mantener a pantalla completa» está desactivado.
- **Serious editor performance fix:** each time you switched scene or tab in the editor, the window's event listeners piled up, so every click re-rendered the window twice as many times as the previous one (1, 2, 4, 8, 16…). After about ten scenes the browser froze. Each click now triggers a single re-render, however many scenes or switches.
- The editor search now filters the list in place (no window re-render per keystroke) and the editor walks the scenes once per render.
- Less work per frame when panning the canvas while “keep background full-screen” is off.

## 0.1.8 (2026-10-29)
- **Arreglo:** la carpeta de la escena actual (y cualquier carpeta que abrieras) se cerraba al hacer clic fuera del menú, porque el cierre «al hacer clic fuera» también cerraba los grupos de carpetas. Ahora solo cierra los menús de la barra y las carpetas siguen abiertas al cambiar de escena, desde la barra o desde Foundry.
- **Fix:** the current scene's folder (and any folder you had opened) closed when clicking outside the menu, because the “close on outside click” also closed the folder groups. It now only closes the bar's menus, and folders stay open when you change scene, from the bar or from Foundry.

## 0.1.7 (2026-10-29)
- **Carpetas:** la carpeta de la escena actual se resalta en el menú y permanece abierta; los grupos que abres a mano y el texto del buscador sobreviven a los redibujados.
- **Ocultar:** un botón de ojo oculta escenas o carpetas del menú (no se borran ni dejan de estar configuradas); «mostrar lo oculto» las deja ver atenuadas. La escena actual siempre se ve.
- **Barra vertical:** un botón cambia entre horizontal y vertical (márgenes izquierdo o derecho); los menús se abren hacia el lado libre y cada orientación recuerda su posición.
- La barra horizontal **ya no baja un icono a una segunda línea** con nombres de escena largos: si no cabe, primero se ocultan los textos de los botones y luego el título.
- **Ajustar pantalla** funcionaba solo con «cubrir pantalla» activado; ahora rellena siempre toda la pantalla con la imagen de la escena, sin deformarla.
- La miniatura del menú aparece al **1 s** (antes 2 s).

- **Folders:** the current scene's folder is highlighted and stays open; groups you open by hand and the search text survive redraws.
- **Hide:** an eye button hides scenes or folders from the menu (nothing is deleted or unconfigured); “show hidden” reveals them dimmed. The current scene is always shown.
- **Vertical bar:** a button toggles horizontal/vertical (left or right margin); menus open towards the free side and each orientation remembers its position.
- The horizontal bar **no longer drops an icon onto a second row** with long scene names: when it doesn't fit, button labels are hidden first, then the title.
- **Fit screen** only worked with “cover screen” enabled; it now always fills the whole screen with the scene image, without distortion.
- The menu thumbnail appears after **1 s** (it was 2 s).

## 0.1.6 (2026-10-28)
- **English everywhere:** the guided tour and the example adventure (“The Raven Inn”) now follow Foundry’s language (English or Spanish); English README section and `docs/DESIGN.md` (design and API).
- Tour y ejemplo en el idioma de Foundry; README y documento de diseño también en inglés.

## 0.1.5 — 2026-10-28
- **Menú de escenas organizado por carpetas.** Si las escenas configuradas están en varias carpetas, el menú las agrupa: la carpeta raíz (p. ej. el capítulo) como encabezado y cada carpeta (ciudad, lugar) plegable con su número de escenas. Se abre sola la de la escena actual y el menú se desplaza hasta ella.
- **Buscador de escenas** en ese menú: filtra por nombre de escena o de carpeta y abre los grupos con coincidencias.
- Redibujar la barra ya no cierra los grupos abiertos.

## 0.1.4 — 2026-10-27
- **Figuras para todas las fichas.** Las opciones (tamaño, escala por profundidad, giro y línea de desplazamiento) valen para **todas** las fichas de una escena configurada, no solo para las del reparto.
- **Barra de tamaño de fichas** (en el menú Figuras): deslizador en px con valor numérico y máximo editable (hasta 4000 px). Actúa en directo mientras se mueve sobre **Todos** o **Seleccionados** (el elegido se resalta y se indica cuántas fichas son). Con suelo marcado es el tamaño en primer plano; sin él, un cuadrado de esos px conservando centro y pies.
- **Giro y línea de desplazamiento** como opciones en Figuras: «Girar en la dirección del movimiento» y «Quitar la línea de desplazamiento». El giro se aplica también tras el movimiento, aunque otro módulo (MR Token Stage) quite el giro automático.
- Los reajustes de tamaño del módulo ya no giran la ficha ni dibujan regla.
- **Efectos como interruptor:** pulsar un efecto que suena lo apaga (antes lo reiniciaba); los activos (y los motivos) se ven claramente: relleno rosa brillante, aro luminoso, icono de altavoz parpadeante y `aria-pressed`.

## 0.1.3 — 2026-10-27
- **Arreglo importante:** con un paquete registrado por otro módulo (como *La Rima de la Doncella*), cualquier acción sin escena —Parar audio, Modo lectura, volumen, parar efectos y todas las opciones de figuras (tamaño, rotación…)— lanzaba «Cannot read properties of undefined (reading 'uuid')». Ahora funcionan.
- Una referencia a un módulo que no está activo (ámbito de flags) ya no lanza un error al dibujar la barra.
- La búsqueda de la configuración de cada escena usa un índice: con paquetes grandes (decenas de escenas) la barra se redibuja mucho más ligera.
- Pruebas nuevas que cubren el enlace de escenas por paquetes registrados.

## 0.1.2 — 2026-10-27
Revisión de fallos de música y figuras.
- **Música y efectos ya no dependen del modo de la lista de origen.** Antes, con una lista en modo secuencial (el de serie), lanzar un efecto cortaba la música, y al terminar un efecto arrancaba solo la pista siguiente. Ahora todo suena desde una copia en la lista «MR- Dirección» (modo desactivado).
- Con escenas que ya enlazan su propia lista (como las de *El Trono de la Sed*) la pista nativa se detiene para no sonar duplicada.
- El audio bloqueado por el navegador ya no lanza excepciones: se espera al primer gesto y, si no llega, avisa. Subir el volumen o activar el modo lectura con el audio bloqueado tampoco falla.
- **Figuras:** la escala por profundidad al arrastrar una figura no funcionaba en Foundry v13 (el movimiento fijaba el tamaño); ahora se reajusta tras el movimiento, siguiendo la línea de los pies. Convive con *El Trono de la Sed*, que antes pisaba tamaño y posición al colocar el reparto.
- Actores y diarios de compendio ya no rompen «Colocar el reparto», «Leer escena» ni las ayudas.
- Activar una escena configurada sin música ya no muestra un aviso, y ya no se lanza dos veces la música.
- Los errores muestran su mensaje en vez de un aviso genérico.
- **Nuevo: asignar audio al vuelo.** Música, motivos, efectos de escena y efectos globales sin audio salen translúcidos; al pulsarlos se abre un selector con buscador, ▶ para oír y «Archivo…». Nuevo chip «Añadir efecto» y botón «Crear motivos habituales».

## 0.1.1 — 2026-10-22
- Arreglo: el panel de marcadores no se redibujaba al cambiar un hito o un reloj hasta recargar (ahora usa `onChange` del ajuste).
- Página del repositorio rehecha: banner con el logo MR de la casa y capturas reales en el mundo de *El Trono de la Sed*.

## 0.1.0 — 2026-10-22
Primera versión pública. La barra de dirección de *MR · El Trono de la Sed* convertida en un módulo independiente del sistema.
- Barra flotante solo-GM compacta (66 px) con selector de escena propio y **vista previa a los 2 s**, lectura, «Mostrar a todos», música, **motivos**, efectos, modo lectura, mezcla y ambientes claro/penumbra/oscuro.
- **Fundido cruzado sin hueco** (3,5 s por defecto, configurable) también al repetir la misma pista.
- **Figuras con perspectiva** sobre el suelo real del fondo (horizonte y puntos de apoyo por escena).
- **Marcadores de partida**: hitos secretos con aviso a la mesa y relojes de N segmentos (solo GM); insignia arrastrable.
- **Editor del GM** (arrastrar y soltar desde el directorio, suelo y horizonte sobre el fondo, autoconfigurar, copiar de otra escena, importar y exportar paquetes JSON).
- **Paquete de dirección** versionado (esquema 1) con validación, API pública `registerPack`/`importPack`/`exportPack`/`dispatch`, hooks `mrDireccion.*` y conversor desde *El Trono de la Sed*.
- Estilos Cristal líquido (por defecto) y Clásico, fondo opcional, arrastre con botón derecho, menús que se cierran al hacer clic fuera, atajos configurables (Alt+B, Alt+H).
- Tutorial guiado nativo, es/en, accesibilidad (roles, `aria-*`, foco visible, `prefers-reduced-motion`).
- Paquete de ejemplo «La Posada del Cuervo» (3 escenas, arte y audio propios).
