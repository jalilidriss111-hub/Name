/* Example mod — copy this file, rename it, and list it in public/mods/mods.json.
   MG.register({...}) accepts any of: items, cars, styles, jobs, apps, i18n, sellers, names, on, init. */
MG.register({
  id: 'example-mod',

  // ---- ITEMS: speakers, amps, films, parts, lights, decor… ----
  items: [
    // a new speaker. type: 'mid' | 'tw' | 'sub' | 'amp' decides which car slot it fits. rms = real power rating (W).
    { id: 'tweeter-pro', n: ['Pro Tweeter', 'تويتر برو'], p: 70, cat: 'audio', tiered: 1, type: 'tw', rms: 70 },
    // a new ceiling light. shape: 'tube' | 'hex' | 'panel'. It shows up in the store and installs in the ceiling fixtures.
    { id: 'neonpanel', n: ['Neon Panel', 'لوحة نيون'], p: 80, cat: 'tools', light: { shape: 'panel', color: 0xff3df2, intensity: 1.4 } },
    // a decor prop placed in the garage once bought+unpacked (box + color, or glb, or build(THREE,M) function)
    { id: 'tirestack', n: ['Tire stack', 'كومة إطارات'], p: 60, cat: 'room', decor: { box: [.8, 1, .8], color: 0x111111, pos: [-5.2, 0, -1.2] /*, glb: '/mods/models/tires.glb', scale: 1 */ } },
  ],

  // ---- CARS: custom silhouette (side profile points) and/or a .glb model ----
  cars: [
    { name: 'Retro Coupe', profile: [[-2.0, .3], [-2.0, .72], [-1.4, .85], [-.8, .9], [-.3, 1.3], [.5, 1.32], [1.1, .95], [1.9, .8], [2.0, .55], [2.0, .3]], width: 1.6 /*, glb: '/mods/models/car.glb', scale: 1 */ },
  ],

  // ---- STYLES: floors, walls, shelves, computer cases, garage door, container ----
  styles: {
    floor: [{ id: 'checker', n: ['Neon floor', 'أرضية نيون'], price: 300, color: 0x1a1030, rough: .2, metal: .3 /*, map: '/mods/textures/floor.jpg', repeat: [4, 4] */ }],
    shelf: [{ id: 'neon', n: ['Neon shelves', 'رفوف نيون'], price: 200, frame: 0xff3df2, board: 0x151525 /*, glb: '/mods/models/shelf.glb' */ }],
    pc: [{ id: 'white', n: ['White tower', 'صندوق أبيض'], price: 180, desk: 0xdddddd, case: 0xf4f4f4, glow: 0xffffff /*, glb: '/mods/models/pc.glb' */ }],
  },

  // ---- A NEW JOB (needs i18n keys k_<jobId> and s_<stepId>) ----
  jobs: { detail: { pay: [150, 220], lv: 1, w: 2, steps: [['prep'], ['polish']] } },

  // ---- A NEW PC APP ----
  apps: [{
    id: 'notes', icon: '📝', title: () => 'Notes',
    render: () => `<h3>Notes</h3><p class="mu">Money: ${money(S.money)}</p><button class="p" data-a="notesBonus">+$10 (mod demo)</button>`,
    actions: { notesBonus: () => { S.money += 10; renderPC() } },
  }],

  i18n: {
    en: { k_detail: 'a full detailing', s_polish: 'Polish the paint', c_audio: 'Car Audio' },
    ar: { k_detail: 'تلميع كامل', s_polish: 'تلميع الطلاء' },
  },

  // ---- HOOKS: tick, deliver, newDay-like events, door, sleep, amenity, styles ----
  on: { deliver: (job, stars, pay) => console.log('[example-mod] delivered', job.car, stars + '★', '$' + pay) },
})
