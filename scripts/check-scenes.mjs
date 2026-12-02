// node --experimental-strip-types scripts/check-scenes.mjs
import assert from 'node:assert/strict'
import { slides } from '../src/scenes.ts'
import { pickInstance } from '../src/routing.ts'

assert.equal(slides.length, 10)
for (const { id, scene } of slides) {
  const ids = new Set(scene.nodes.map((n) => n.id))
  for (const route of scene.routes) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const hops = typeof route.hops === 'function' ? route.hops(attempt) : route.hops
      assert.ok(hops.length, `${id}/${route.id} sin pasos`)
      for (const h of hops) assert.ok(ids.has(h.from) && ids.has(h.to), `${id}/${route.id}: ${h.from}>${h.to}`)
    }
  }
}
for (let n = 0; n < 100; n++) {
  const i = pickInstance(n, 3)
  assert.ok(Number.isInteger(i) && i >= 0 && i < 3, `pickInstance(${n}, 3) = ${i}`)
}
console.log('escenas OK')
