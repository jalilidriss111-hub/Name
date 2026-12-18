# ModGarage — React project

Run:  `npm install` then `npm run dev`  (build: `npm run build`)  ·  three.js is pinned to 0.128.0 on purpose.

## Structure
```
src/                 React shell (App.jsx = overlays, TouchControls.jsx = phone buttons, engineLoader.js)
public/engine/       the game, plain scripts — editable WITHOUT rebuilding
  00-core.js         data, i18n, items, STYLES, MG mod API, save system
  10-audio.js        WebAudio engine + speaker / blown-cone simulation
  20-world.js        3D world: garage, door, lights, container, cars, shelves
  30-logic.js        economy, jobs, offers, bills, sleeping/amenities
  40-pc-system.js    ★ THE COMPUTER SYSTEM (separate file): app registry + all PC apps
  50-ui.js           menus, job panel (mount / wire / tune), HUD
  60-input.js        keyboard/mouse/touch API, main loop, ?trailer=1 mode
  99-boot.js         starts the game after mods load
public/mods/         your mods + mods.json (list of mod files to load)
```

## New in this version
- Roll-up garage door (open/close from inside or outside via E or the wall buttons).
- Light switch on the wall; buy LED tube / hex panel lights in the store, install or swap them in the 4 ceiling fixtures; E on an installed fixture turns it on/off.
- Living container beside the shop: bed (sleep until morning, bills tick over), toilet, sink, shower, fridge, coffee, its own lights and door. Energy and hygiene meters.
- Touch controls (joystick, look-drag, E / drop / photo / run / pause). They appear on touch devices and vanish when a mouse is used.
- Trailer: open the game at `/?trailer=1` (add `&lang=ar`). It plays a 30 s cinematic ending on MODGARAGE / COMING SOON. No button; screen-record it.

## Modding (see public/mods/example-mod.js)
`MG.register({ items, cars, styles, jobs, apps, i18n, sellers, names, on, init })`
| What | How |
|---|---|
| Speakers / amps / parts | `items` with `cat:'audio'`, `type:'mid'|'tw'|'sub'|'amp'`, `rms`, `tiered:1` |
| Lights | item with `light:{shape:'tube'|'hex'|'panel',color,intensity}` |
| Decor / furniture | item `cat:'room'` with `decor:{box,color,pos,ry,glb,build}` |
| Cars | `cars:[{name,profile,width,glb,scale}]` |
| Flooring, walls, shelves, computer case/desk, garage door, container | `styles:{floor|wall|shelf|pc|door|container:[…]}` (colors, `map` texture URL, or `glb`) |
| New jobs | `jobs:{id:{pay,lv,w,steps}}` + i18n keys `k_id`, `s_step` |
| PC apps / theme | `PC.register({...})`, `PC.theme={'--ac':'#0ff'}` (file 40-pc-system.js) |
| Translations | `i18n:{en:{…},ar:{…}}` |
| Events | `on:{tick,deliver,door,sleep,amenity,styles}` |

`.glb` models replace the default mesh of that object (`glb`, `scale`, `offset`, `rot`) for: cars, computer, shelves, decor items. Put files in `public/mods/models/`.
Because the engine files are plain scripts, any mod can also read/write globals directly (`S` = game state, `ITEM`, `STYLES`, `scene`, …).

## Android / desktop
`base:'./'` is set in vite.config.js, so `npm run build` output can be wrapped with Capacitor (APK) or Electron.

## Honest notes
- The React build itself was not run in the authoring sandbox (no network); the engine logic was tested headless with stubbed 3D APIs. Expect to tune visuals.
- YouTube links are not supported inside a sandboxed page; local audio files are.

## Bundled models (public/models/)
cars (car_*.glb, fictional names in CARDEFS), city.glb (small trimmed piece), house.glb (exterior, replaces the container), interior.glb (loaded only inside the house; the whole garage map is disposed while you're in), pc.glb, chair.glb, shelf.glb, couch.glb (outdoor), spoiler.glb, spk_sealed.glb / spk_wood.glb (garage speaker by tier).
Replace any file with your own GLB of the same name, or change the paths in `CARDEFS` (00-core.js) / `25-house.js`.
Notes: model orientation (car fronts, chair, house porch, shelf board heights) was set from geometry analysis only, not seen in a real render — adjust `rot` / `fitGLB` args if something faces the wrong way. `low-poly_cars.glb` and `city` beyond the trimmed piece were not used.
