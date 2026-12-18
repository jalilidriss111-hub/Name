// Loads the game engine (plain scripts in /public/engine) and every mod listed in /public/mods/mods.json.
// Engine files are classic scripts sharing one scope, so they stay editable WITHOUT rebuilding the React app.
const ENGINE = ['00-core', '10-audio', '20-world', '25-house', '30-logic', '40-pc-system', '50-ui', '60-input']

function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script')
    s.src = src
    s.async = false
    s.onload = res
    s.onerror = () => rej(new Error('Failed to load ' + src))
    document.body.appendChild(s)
  })
}

export async function loadEngine(THREE_NS) {
  if (window.__mgLoaded) return
  window.__mgLoaded = true
  window.THREE = { ...THREE_NS } // plain copy so GLTFLoader can attach itself
  try { await import('three/examples/js/loaders/GLTFLoader.js') } catch (e) { console.warn('GLTFLoader unavailable (.glb mods disabled)', e) }
  const base = import.meta.env.BASE_URL
  for (const f of ENGINE) await loadScript(`${base}engine/${f}.js`)
  let mods = []
  try { mods = await (await fetch(`${base}mods/mods.json`)).json() } catch (e) { console.warn('no mods.json') }
  for (const m of mods) { try { await loadScript(`${base}mods/${m}`) } catch (e) { console.error(e) } }
  await loadScript(`${base}engine/99-boot.js`)
}
