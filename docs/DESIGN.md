# MR- Dirección · Design and API

*Versión en castellano: [DISENO.md](DISENO.md).*

## Architecture
No build step: native ES modules for Foundry v13/v14. Foundry-free logic lives in `js/core/` and is tested with `node --test`.

| Layer | Files | What it does |
|---|---|---|
| Pure core | `core/schema` `perspective` `crossfade` `geometry` `markers` `autoconfig` `trono` | Schema and validation, figure perspective, crossfade, geometry, markers, auto-configuration, Trono converter |
| Data | `store.mjs`, `refs.mjs` | Per-scene configuration (flag) + world settings + in-memory registry; reference resolution |
| Audio | `audio.mjs` | Crossfade, motifs, effects, mix, ambience |
| Figures | `figures.mjs` | Place the cast, depth scaling while dragging, screen cover |
| Interface | `director.mjs`, `markers.mjs`, `editor.mjs`, `ui.mjs` | Bar, badge/panel, editor (ApplicationV2), right-button dragging |
| Extras | `tutorial.mjs`, `example.mjs`, `api.mjs`, `settings.mjs`, `main.mjs` | Native tour, example installer, public API, settings and shortcuts |

Nothing uses `game.system.id`: anything system-specific would go into a separate adapter (none is needed today).

## Where things are stored
- **Scene**: `flags.mr-direccion.config` (travels with the scene, also inside compendiums/adventures).
- **World**: setting `global` (fade, motifs, global effects, milestones and clocks), `mix` (volume, reading mode), `figures` (figure options), `markerState` (unlocked milestones, clock values and `event`, the latest clock announcement: it travels in the setting itself and each client shows it on change, no sockets). Visibility: a `public:false` milestone stays secret even when achieved (the table neither sees nor counts it nor gets a notice); a clock is GM-only unless `public:true`; `announce:true` shows everyone an announcement (title, segments and `phrases`: one per segment, or a single one for all) when it advances; Shift + click forces the announcement with a line of your own.
- **Client**: bar visibility, background, style, own fade, bar and badge position, editor state, tour offered.
- **Memory**: packs registered by other modules with `registerPack` (never written to the world).

## Direction pack (schema 1)
```jsonc
{
  "schema": 1, "id": "my-adventure", "title": "…", "version": "1.0.0",
  "settings": {
    "fade": 3.5,                                         // s; null = client value / 3.5
    "motifs":  [{"id":"tension","label":"Tension","icon":"eye","music":REF,"group":"pc"}],   // group: a section id or ""
    "motifGroups": [{"id":"pc","label":"PCs"}],   // sections, in order; inside each one the "motifs" order applies
    "effects": [{"id":"bell","label":"Bell","icon":"bell","sound":REF}],   // global chips
    "markers": {"milestones":[{"id":"x","label":"…","public":true}], "clocks":[{"id":"r","label":"…","segments":6,"public":false,"announce":false,"phrases":["…"]}]}
  },
  "scenes": [{
    "ref": REF,                 // scene
    "order": 0, "name": "",
    "reading": REF,             // JournalEntry or JournalEntryPage
    "music": REF,               // playlist sound or file
    "motifs": null | ["tension"],   // null = every motif with music
    "cues": [{"label":"","icon":"wind","sound":REF}],
    "ambient": "light"|"dim"|"dark"|null,
    "figures": [{"ref":REF,"label":""}],     // actors
    "handouts": [{"ref":REF,"label":""}],    // journals, pages, actors or images
    "images": [{"ref":REF,"label":"","pos":"c|tl|tr|bl|br"}], // scene images: a tile in the centre or a quadrant of the visible area (core/images.mjs); flag mr-direccion.image = index
    "notes": "", "thumb": "path.webp",
    "stage": {"mode": "horizon|vanishing|none", "eye": 0.5, "vp": [x,y]|null, "ref": [x0,y0,x1,y1]|null, "refM": 2.1, "anchors": [[x,y],…]}   // fractions of the background; no mode = horizon
  }]
}
```
**REF** = `{"uuid"}` · `{"src"}` (file; creates a sound in the «MR- Dirección» playlist) · `{"flag":[scope,key,value]}` · `{"name"}` · `{"sceneFlag":[scope,key]}` (reading linked through scene flags, as Trono does). A bare string is read as a uuid or a path. `validatePack` normalizes (clamps ranges, drops cues without sound, unique ids), returns `errors` and `warnings`, and rejects future schemas with a clear message.

## Perspective
Three modes per scene (`stage.mode`): **horizon** (the `eye` line), **vanishing** (vanishing point: you mark the **exit rectangle** `ref`, where the perspective ends; as in a drawing, each corner of the image is joined to its corner of the rectangle and the four lines cross at the vanishing point —`vpFromBox`, least squares when it is not exact—; with no rectangle the manual point `vp` applies; with a level camera its height acts as `eye` and its X does not change size; when there are no anchors the cast is staggered along the rays, `vpAnchors`) and **none** (top-down view: no scaling, uniform size). `effectiveStage` resolves which one applies; modes are backward compatible (no `mode` = horizon).

**Rectangle and scale** (`stage.ref`, `stage.refM`): in vanishing-point mode it is the exit rectangle (ceiling ≈ 2.7 m); in horizon mode, a scale reference over an object of known size (a door, 2.1 m). With a level camera, a 1.75 m person at the rectangle's base is `1.75/refM` of its height; `refScale` turns that into a factor `k` over the base model (head on the horizon), which `figureSize` applies. With no reference `k=1` and nothing changes; with one, size 360 in the bar equals real scale. `eyeFromRef` puts the horizon at eye height (1.6 m) measured on the rectangle.

Figure height = `(feet − eye) · scene height / visible · (pixels / 360)`, with `visible = 0.885` and a feet margin of `0.055` by default; each token uses its real measures (`js/core/metrics.mjs` reads its transparency through a canvas, cached per image; if they are not credible or the image cannot be read the defaults apply). The horizon `eye` accepts −3…1.5 (high angle); `stage.k` is the calibrated scale and overrides the rectangle's. In the editor (horizon mode) there are two calibrations, neither with tokens. **“Mark the floor”** (`calibrateFloor`, `stage.floor={quad,widthM}`): 4 corners on a real floor rectangle (far-left, far-right, near-right, near-left) plus how wide its bottom edge is; with a level camera the receding sides converge on the horizon line (with two vanishing points, weighted by how well defined each is, and their distance gives the focal length), the perspective is undone with the camera at height 1 and the real measure gives the camera height hc, so k = 1.75 / hc / (pixels/360); `defaultFloorQuad` starts from the current horizon and scale, so leaving it alone changes nothing, and the result is recomputed live with the sides extended to the horizon. **Raised planes** (`stage.planes=[{quad,widthM,k}]`, up to 8): a rectangle on a platform, balcony or stairs; with the horizon already given only its scale is computed, and figures whose feet fall inside (`planeK`, `inQuad`) use that k instead of the scene's; they are recomputed when the floor's horizon changes. **“Calibrate with silhouettes”** places two silhouettes (`defaultSilhouettes`, which start from the current perspective and so change nothing if left alone): you drag the feet and stretch the head, `calibrate()` recomputes live, it is saved on release and a ghost silhouette follows the cursor at that point's size. Each resize writes `sort` = the feet line, so the nearest is drawn in front. Figures are only placed on the floor anchors; dragging recomputes the size keeping the center and the feet line. The initial size on creation is only given to tokens placed by the bar (`placed` flag) or to listed actors; the other options (rescale on move, rotation, ruler, size bar) apply to every token in a configured scene. In v13 the depth rescale is a second update after the movement (`updateToken`), and turning toward the movement is also reapplied there because other modules may remove it.

**Calibration methods** (`stage.method`, Perspective tab in `js/perspective-tab.mjs`; `effectiveStage` resolves each to `{eye,k,vp?}`): `floor` = floor rectangle (`calibrateFloor`, stores `floor={quad,widthM}` and the resulting `eye`/`k`); `exit` = corridor or street (exit rectangle `ref` → vanishing point via `vpFromBox`, scale via `refScale` with `refM` = real height of the far end); `people` = two silhouettes (`calibrate`, stores `people`); `ref` = object of known size (`ref` + `refM`, horizon by hand or `eyeFromRef`); `manual` = `eye` and `k` by hand; `none` = no perspective. Older scenes are mapped with `stageMethod` (nothing calibrating them → `none`, as before). Common to all: `fine` (0.5–2) multiplies the size in `figureSize`; `personHeight` gives the height of the test silhouette and the points; raised planes (`planes`) are recomputed with `syncPlanes` whenever the horizon changes; with no placement points the cast follows `vpAnchors` from the vanishing point or the centre of the horizon.

## Crossfade
The incoming track starts **without `await`** (`playSound` waits for its whole fade-in), the outgoing ones stop at the same time and the incoming one is ramped by hand over the same duration → constant total volume (`crossfadeGain`). A track that is already playing is not cut. Loops: Ogg Opus ≤ 10 min (Foundry buffers them: gapless loop).

## Managed sounds
Everything the bar plays is played from a **copy** in the «MR- Dirección» playlist (disabled mode, key `channel|path`; music is copied with loop). That way the mode of the source playlist does not matter: in sequential mode Foundry cuts other sounds when one plays and starts the next one when it ends. If the scene links a native playlist, that track is stopped on activation (`quiesceNative`). While audio is still locked, the module waits for `game.audio.unlock` (max. 2.5 s) before touching a sound.

## Quick assignment
Anything without resolvable audio is shown translucent (`.mrd-off`) and its button opens the picker (`picker.mjs`): scene music, motif (global), scene effect (or a new one) and global effect.

## API
`game.modules.get('mr-direccion').api`: `registerPack(pack)`, `importPack(pack, {replace})`, `exportPack()`, `validatePack`, `dispatch(action, arg)`, `sceneConfig(scene)`, `globalSettings()`, `openEditor(sceneId)`, `startTutorial()`, `installExample()`, `converters.trono(...)`.
Hooks: `mrDireccion.ready(api)`, `.packRegistered(pack)`, `.packImported(pack, report)`, `.sceneChanged(scene, cfg)`, `.motif(id, scene)`, `.marker('milestone'|'clock', id, value)`.
`dispatch` actions: `view read activate music motif effect quiet level stop stop-effects ambient fit figures figure presentation resize resize-selected recenter compact editor tutorial markers marker clock handout`. In the argument, `@` = current scene (`@Dir[motif|tension~@]{Tension}` is a clickable cue inside a journal).

## Decisions
1. **Visible name**: «MR- Dirección» (id and repo `mr-direccion`).
2. **Example audio**: the base module ships no motifs or effects of its own; audio lives only in the example pack (synthesized with ffmpeg, CC BY 4.0). Common motifs are added with a button in the Global tab, then you assign music to each.
3. **Editor**: its own window (ApplicationV2; remembers position, size, scene and tab), opened from the bar, from Settings → Direction editor, or through the API.

Other: horizon and anchors are edited on top of the scene background; `cover` (cover the screen) is **off** by default (on in Trono, for its panoramic backgrounds); editor changes save instantly, no «Save» button; the bar shows up empty with «Open editor» when no scene is configured yet, so the tour works from day one.

## Pending / not verified
- Foundry **v14** not tested (only v13.351 installed); no deprecated v13 APIs are used.
- Audio verified by state and volume ramp, not by ear.
- Dragging documents from the sidebar into the editor follows the standard pattern (`TextEditor.getDragEventData`) but only the logic and clicks were tested, not a real mouse drag.
