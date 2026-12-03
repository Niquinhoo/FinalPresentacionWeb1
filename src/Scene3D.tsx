import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { animate, stagger } from 'animejs'
import type { Hop, Scene, SceneNode, Tone } from './scenes.ts'

const COLORS: Record<Tone, number> = { mint: 0x3bb393, yellow: 0xf9d276, coral: 0xe0714c }
// cuerpos pastel: se despegan del fondo oscuro; el tono saturado queda para LEDs, flechas y paquetes
const PASTEL: Record<Tone, number> = { mint: 0xa8e6d2, yellow: 0xffe4a8, coral: 0xffb9a6 }
const INK = 0x14201b
const LABEL_HEIGHT: Record<SceneNode['kind'], number> = { browser: 2.5, cluster: 3, db: 2.4, box: 1.9 }
const ISO = new THREE.Vector3(1, 1, 1).normalize()

type RouteCurve = {
  curve: THREE.QuadraticBezierCurve3
  preferredT: number
  tone: Tone
  to: string
}

type Rect = { left: number; right: number; top: number; bottom: number }

function overlapArea(a: Rect, b: Rect): number {
  const x = Math.min(a.right, b.right) - Math.max(a.left, b.left)
  if (x <= 0) return 0
  const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
  return y > 0 ? x * y : 0
}

function buildRouteCurves(nodes: SceneNode[], hops: Pick<Hop, 'from' | 'to' | 'tone'>[]): RouteCurve[] {
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const dirTotals = new Map<string, number>()
  const edgeSet = new Set<string>()
  for (const h of hops) {
    const key = `${h.from}>${h.to}`
    dirTotals.set(key, (dirTotals.get(key) ?? 0) + 1)
    edgeSet.add(key)
  }

  const dirSeen = new Map<string, number>()
  return hops.map((h) => {
    const key = `${h.from}>${h.to}`
    const sameCount = dirTotals.get(key) ?? 1
    const sameIdx = dirSeen.get(key) ?? 0
    dirSeen.set(key, sameIdx + 1)
    const hasReverse = edgeSet.has(`${h.to}>${h.from}`)

    const fromNode = byId.get(h.from)!
    const toNode = byId.get(h.to)!
    const a = new THREE.Vector3(...fromNode.pos).setY(1.05)
    const b = new THREE.Vector3(...toNode.pos).setY(1.05)
    const dir = b.clone().sub(a)
    const dist = Math.hypot(dir.x, dir.z)
    const perp = dist > 0.01 ? new THREE.Vector3(-dir.z / dist, 0, dir.x / dist) : new THREE.Vector3(0, 0, 1)

    const others = nodes.filter((n) => n.id !== h.from && n.id !== h.to)
    let blocked = false
    if (dist > 0.01) {
      for (const other of others) {
        const ox = other.pos[0] - a.x
        const oz = other.pos[2] - a.z
        const projT = (ox * dir.x + oz * dir.z) / (dist * dist)
        if (projT > 0.14 && projT < 0.86) {
          const cx = a.x + dir.x * projT
          const cz = a.z + dir.z * projT
          if (Math.hypot(other.pos[0] - cx, other.pos[2] - cz) < 2.9) {
            blocked = true
            break
          }
        }
      }
    }

    const scoreSide = (lat: number) => {
      const mx = (a.x + b.x) / 2 + perp.x * (lat * 0.5)
      const mz = (a.z + b.z) / 2 + perp.z * (lat * 0.5)
      let minDist = Infinity
      for (const other of others) {
        minDist = Math.min(minDist, Math.hypot(other.pos[0] - mx, other.pos[2] - mz))
      }
      // En vista isométrica desde (+1,+1,+1), +z proyecta hacia abajo (espacio libre lejos de etiquetas)
      return (Number.isFinite(minDist) ? minDist : 10) + (perp.z * lat > 0 ? 0.55 : 0)
    }

    const laneDelta = sameIdx - (sameCount - 1) / 2
    const spreadT = sameCount > 1 ? 0.22 + (sameIdx / (sameCount - 1)) * 0.56 : 0.5
    const laneStep = sameCount > 2 ? Math.min(1.15, 3.2 / sameCount) : 1.45
    const yStep = sameCount > 2 ? 0.55 : 0.85
    let lateral = 1.0
    let arcY = 1.85 + dist * 0.11
    let preferredT = 0.5

    if (blocked) {
      const swing = Math.max(4.4, dist * 0.34)
      const sign = scoreSide(swing) >= scoreSide(-swing) ? 1 : -1
      lateral = sign * swing + laneDelta * laneStep
      arcY = 2.0 + dist * 0.09 + sameIdx * yStep
      if (sameCount > 1) preferredT = spreadT
    } else if (hasReverse) {
      lateral = 2.2 + laneDelta * laneStep
      arcY = 1.95 + dist * 0.1 + sameIdx * yStep
      preferredT = sameCount > 1 ? spreadT : (h.from < h.to ? 0.44 : 0.56)
    } else if (sameCount > 1) {
      const baseSign = scoreSide(1.2) >= scoreSide(-1.2) ? 1 : -1
      lateral = baseSign * 1.0 + laneDelta * Math.max(1.4, laneStep * 1.35)
      arcY = 1.85 + dist * 0.1 + sameIdx * yStep
      preferredT = spreadT
    } else {
      const sign = scoreSide(1.1) >= scoreSide(-1.1) ? 1 : -1
      lateral = sign * 1.1
    }

    const mid = a.clone().lerp(b, 0.5).addScaledVector(perp, lateral).setY(arcY)
    return {
      curve: new THREE.QuadraticBezierCurve3(a, mid, b),
      preferredT,
      tone: h.tone ?? 'mint',
      to: h.to,
    }
  })
}

function buildNode({ kind, tone = 'mint' }: SceneNode, leds: THREE.Mesh[]) {
  const group = new THREE.Group()
  const color = COLORS[tone]
  const body = new THREE.MeshStandardMaterial({ color: PASTEL[tone], metalness: 0, roughness: 0.85 })
  const edge = new THREE.LineBasicMaterial({ color: INK })
  const add = (geometry: THREE.BufferGeometry, x: number, y: number, z: number, material: THREE.Material = body) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x, y, z)
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 30), edge))
    group.add(mesh)
  }

  // baldosa base: recorta cada componente contra la grilla
  add(new THREE.BoxGeometry(3, 0.14, 3), 0, -0.07, 0, new THREE.MeshStandardMaterial({ color: 0x2f3b36, roughness: 1 }))

  if (kind === 'cluster') {
    // tres racks, cada uno con cuatro servidores y su LED
    for (const [x, z] of [[-0.8, 0.3], [0.8, 0.3], [0, -0.8]]) {
      for (let level = 0; level < 4; level++) {
        add(new THREE.BoxGeometry(1.3, 0.36, 0.9), x, 0.25 + level * 0.46, z)
        const led = new THREE.Mesh(new THREE.SphereGeometry(0.06), new THREE.MeshBasicMaterial({ color, transparent: true }))
        led.position.set(x + 0.45, 0.25 + level * 0.46, z + 0.47)
        leds.push(led)
        group.add(led)
      }
    }
  } else if (kind === 'db') {
    for (let level = 0; level < 3; level++) add(new THREE.CylinderGeometry(0.95, 0.95, 0.45, 32), 0, 0.3 + level * 0.58, 0)
  } else if (kind === 'browser') {
    add(new THREE.BoxGeometry(2.4, 1.6, 0.15), 0, 1.15, 0)
    add(new THREE.BoxGeometry(2.1, 0.12, 0.2), 0, 1.65, 0.02)
    add(new THREE.BoxGeometry(1, 0.15, 0.7), 0, 0.1, 0)
  } else {
    add(new THREE.BoxGeometry(1.3, 1.3, 1.3), 0, 0.7, 0)
  }
  return group
}

type Engine = {
  send: (stepIndex: number, tone: Tone, onDone: () => void) => () => void
  show: (routeHops: Pick<Hop, 'from' | 'to' | 'tone'>[]) => void
}

export default function Scene3D({ scene, ambient = false }: { scene: Scene; ambient?: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const labelRefs = useRef(new Map<string, HTMLElement>())
  const arrowRefs = useRef<(HTMLButtonElement | null)[]>([])
  const engineRef = useRef<Engine | null>(null)
  const [routeId, setRouteId] = useState(scene.routes[0].id)
  const [attempt, setAttempt] = useState(0)
  const [step, setStep] = useState({ index: 0, auto: true, run: 0 })

  const route = scene.routes.find((r) => r.id === routeId) ?? scene.routes[0]
  const hops = typeof route.hops === 'function' ? route.hops(attempt) : route.hops
  const hop = hops[step.index] ?? hops[0]
  arrowRefs.current.length = hops.length

  useEffect(() => {
    const stage = stageRef.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const world = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400)
    const root = new THREE.Group()
    world.add(root, new THREE.HemisphereLight(0xffffff, 0x3a4a44, 2.4))
    // luz de arriba y algo de frente: techo claro, caras laterales en dos tonos (lectura isométrica)
    const sun = new THREE.DirectionalLight(0xffffff, 1.4)
    sun.position.set(2, 10, 5)
    world.add(sun)
    root.add(new THREE.GridHelper(48, 48, 0x35574d, 0x232c29))

    // Sin WebGL la presentación sigue usable: quedan etiquetas, flechas y textos.
    let renderer: THREE.WebGLRenderer | null = null
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      stage.prepend(renderer.domElement)
    } catch (error) {
      console.warn('WebGL no disponible', error)
    }

    const leds: THREE.Mesh[] = []
    const groups = new Map(scene.nodes.map((node) => {
      const group = buildNode(node, leds)
      group.position.set(...node.pos)
      root.add(group)
      return [node.id, group] as const
    }))
    if (!reduced) {
      animate([...groups.values()].map((g) => g.position), { y: { from: 5 }, delay: stagger(70), duration: 800, ease: 'outBounce' })
    }

    const paths = new THREE.Group()
    const packet = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), new THREE.MeshBasicMaterial())
    packet.visible = false
    root.add(paths, packet)
    let activeCurves: RouteCurve[] = []

    const disposeTree = (object: THREE.Object3D) => object.traverse((child) => {
      const mesh = child as THREE.Mesh
      mesh.geometry?.dispose()
      for (const material of [mesh.material].flat()) material?.dispose()
    })

    engineRef.current = {
      show(routeHops) {
        disposeTree(paths)
        paths.clear()
        activeCurves = buildRouteCurves(scene.nodes, routeHops)
        for (const item of activeCurves) {
          const tint = PASTEL[item.tone]
          paths.add(new THREE.Mesh(
            new THREE.TubeGeometry(item.curve, 48, 0.04, 8),
            new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0.78 }),
          ))
          const head = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.56, 16), new THREE.MeshBasicMaterial({ color: tint }))
          head.position.copy(item.curve.getPoint(0.82))
          head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), item.curve.getTangent(0.82))
          paths.add(head)
        }
      },
      send(stepIndex, tone, onDone) {
        const item = activeCurves[stepIndex]
        if (!item) return () => {}
        const progress = { t: 0 }
        packet.material.color.setHex(COLORS[tone])
        packet.visible = true
        let pulse: ReturnType<typeof animate> | undefined
        const travel = animate(progress, {
          t: 1,
          duration: reduced ? 1 : 1100,
          ease: 'inOutQuad',
          onUpdate: () => item.curve.getPoint(progress.t, packet.position),
          onComplete: () => {
            const target = groups.get(item.to)
            if (target && !reduced) pulse = animate(target.scale, { x: [1.18, 1], y: [1.18, 1], z: [1.18, 1], duration: 450, ease: 'outBack' })
            onDone()
          },
        })
        return () => { travel.cancel(); pulse?.complete() }
      },
    }

    const xs = scene.nodes.map((n) => n.pos[0])
    const zs = scene.nodes.map((n) => n.pos[2])
    const center = new THREE.Vector3((Math.min(...xs) + Math.max(...xs)) / 2, 1.2, (Math.min(...zs) + Math.max(...zs)) / 2)
    camera.position.copy(ISO).multiplyScalar(60).add(center)
    camera.lookAt(center)
    camera.updateMatrixWorld()

    // caja de nodos + curvas de todas las rutas en espacio de cámara: define el encuadre ortográfico
    const view = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity }
    const corner = new THREE.Vector3()
    const expandView = (x: number, y: number, z: number) => {
      corner.set(x, y, z).applyMatrix4(camera.matrixWorldInverse)
      view.minX = Math.min(view.minX, corner.x); view.maxX = Math.max(view.maxX, corner.x)
      view.minY = Math.min(view.minY, corner.y); view.maxY = Math.max(view.maxY, corner.y)
    }
    for (const n of scene.nodes) {
      for (const dx of [-1.9, 1.9]) for (const dz of [-1.9, 1.9]) for (const y of [0, LABEL_HEIGHT[n.kind] + 1.05]) {
        expandView(n.pos[0] + dx, y, n.pos[2] + dz)
      }
    }
    for (const r of scene.routes) {
      const variants = typeof r.hops === 'function' ? [0, 1, 2].map((a) => r.hops instanceof Function ? r.hops(a) : []) : [r.hops]
      for (const routeHops of variants) {
        for (const item of buildRouteCurves(scene.nodes, routeHops)) {
          for (const t of [0.25, 0.5, 0.75]) {
            const p = item.curve.getPoint(t)
            expandView(p.x, p.y, p.z)
          }
        }
      }
    }

    const midX = (view.minX + view.maxX) / 2
    const midY = (view.minY + view.maxY) / 2
    let width = 1
    let height = 1
    const resize = () => {
      width = stage.clientWidth || 1
      height = stage.clientHeight || 1
      const aspect = width / height
      const pad = width < 460 ? 1.18 : 1.11
      let halfW = (view.maxX - view.minX) / 2 * pad
      let halfH = (view.maxY - view.minY) / 2 * pad
      if (halfW / halfH > aspect) halfH = halfW / aspect
      else halfW = halfH * aspect
      Object.assign(camera, { left: midX - halfW, right: midX + halfW, top: midY + halfH, bottom: midY - halfH })
      camera.updateProjectionMatrix()
      renderer?.setSize(width, height)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(stage)
    resize()

    // arrastrar gira la escena alrededor de su centro
    let yaw = 0
    let dragX: number | null = null
    const down = (e: PointerEvent) => { if (!(e.target as Element).closest('button')) { dragX = e.clientX; stage.setPointerCapture(e.pointerId) } }
    const move = (e: PointerEvent) => { if (dragX !== null) { yaw = THREE.MathUtils.clamp(yaw + (e.clientX - dragX) * 0.005, -0.5, 0.5); dragX = e.clientX } }
    const up = () => { dragX = null }
    stage.addEventListener('pointerdown', down)
    stage.addEventListener('pointermove', move)
    stage.addEventListener('pointerup', up)
    stage.addEventListener('pointercancel', up)

    const point = new THREE.Vector3()
    const projectToStage = (local: THREE.Vector3) => {
      point.copy(local).applyMatrix4(root.matrixWorld).project(camera)
      return {
        x: (point.x + 1) / 2 * width,
        y: (1 - point.y) / 2 * height,
      }
    }
    const clampToStage = (x: number, y: number, halfW: number, halfH: number, margin = 8) => ({
      x: THREE.MathUtils.clamp(x, halfW + margin, Math.max(halfW + margin, width - halfW - margin)),
      y: THREE.MathUtils.clamp(y, halfH + margin, Math.max(halfH + margin, height - halfH - margin)),
    })

    let frame = 0
    const tick = (time: number) => {
      const angle = yaw + (reduced ? 0 : Math.sin(time / 4000) * 0.05)
      root.rotation.y = angle
      root.position.set(center.x - (center.x * Math.cos(angle) + center.z * Math.sin(angle)), 0, center.z - (center.z * Math.cos(angle) - center.x * Math.sin(angle)))
      root.updateMatrixWorld()
      if (!reduced) leds.forEach((led, i) => { (led.material as THREE.Material).opacity = 0.3 + 0.7 * Math.abs(Math.sin(time / 500 + i * 1.7)) })

      const occupied: Rect[] = []
      for (const node of scene.nodes) {
        const label = labelRefs.current.get(node.id)
        if (!label) continue
        const halfW = (label.offsetWidth || 72) / 2
        const halfH = (label.offsetHeight || 28) / 2
        const projected = projectToStage(new THREE.Vector3(node.pos[0], LABEL_HEIGHT[node.kind] + 0.38, node.pos[2]))
        const pos = clampToStage(projected.x, projected.y, halfW, halfH, 8)
        label.style.transform = `translate(-50%, -50%) translate(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px)`
        occupied.push({
          left: pos.x - halfW - 5,
          right: pos.x + halfW + 5,
          top: pos.y - halfH - 5,
          bottom: pos.y + halfH + 5,
        })
      }

      activeCurves.forEach((item, i) => {
        const arrow = arrowRefs.current[i]
        if (!arrow) return
        const halfW = (arrow.offsetWidth || 28) / 2
        const halfH = (arrow.offsetHeight || 28) / 2

        const totalOverlap = (cx: number, cy: number) => {
          const rect: Rect = { left: cx - halfW - 3, right: cx + halfW + 3, top: cy - halfH - 3, bottom: cy + halfH + 3 }
          let sum = 0
          for (const occ of occupied) sum += overlapArea(rect, occ)
          return sum
        }

        // Primero intenta deslizar el badge sobre su propia curva antes de desplazarlo en 2D
        const tOffsets = [0, 0.08, -0.08, 0.16, -0.16, 0.24, -0.24]
        let best = clampToStage(0, 0, halfW, halfH, 8)
        let bestPenalty = Infinity
        for (const dt of tOffsets) {
          const t = THREE.MathUtils.clamp(item.preferredT + dt, 0.2, 0.8)
          const p = projectToStage(item.curve.getPoint(t))
          const clamped = clampToStage(p.x, p.y, halfW, halfH, 8)
          const penalty = totalOverlap(clamped.x, clamped.y)
          if (penalty === 0) {
            best = clamped
            bestPenalty = 0
            break
          }
          if (penalty < bestPenalty) {
            best = clamped
            bestPenalty = penalty
          }
        }

        if (bestPenalty > 0) {
          const anchor = projectToStage(item.curve.getPoint(item.preferredT))
          const pNext = projectToStage(item.curve.getPoint(Math.min(0.9, item.preferredT + 0.04)))
          const baseAngle = Math.atan2(pNext.y - anchor.y, pNext.x - anchor.x) + Math.PI / 2
          const dirs = [0, Math.PI, Math.PI / 4, -Math.PI / 4, (3 * Math.PI) / 4, -(3 * Math.PI) / 4, Math.PI / 2, -Math.PI / 2]
          outer: for (const r of [18, 30, 42, 54]) {
            for (const d of dirs) {
              const cand = clampToStage(anchor.x + Math.cos(baseAngle + d) * r, anchor.y + Math.sin(baseAngle + d) * r, halfW, halfH, 8)
              const penalty = totalOverlap(cand.x, cand.y)
              if (penalty === 0) {
                best = cand
                break outer
              }
              if (penalty < bestPenalty) {
                best = cand
                bestPenalty = penalty
              }
            }
          }
        }

        arrow.style.transform = `translate(-50%, -50%) translate(${best.x.toFixed(1)}px, ${best.y.toFixed(1)}px)`
        occupied.push({
          left: best.x - halfW - 4,
          right: best.x + halfW + 4,
          top: best.y - halfH - 4,
          bottom: best.y + halfH + 4,
        })
      })

      renderer?.render(world, camera)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      stage.removeEventListener('pointerdown', down)
      stage.removeEventListener('pointermove', move)
      stage.removeEventListener('pointerup', up)
      stage.removeEventListener('pointercancel', up)
      disposeTree(world)
      renderer?.dispose()
      renderer?.forceContextLoss()
      renderer?.domElement.remove()
      engineRef.current = null
    }
  }, [scene])

  // hops se recalcula en cada render; la clave textual evita reiniciar la animación sin cambios reales
  const hopsKey = hops.map((h) => `${h.from}>${h.to}:${h.tone ?? 'mint'}`).join(',')
  useEffect(() => {
    const parsed = hopsKey.split(',').map((entry) => {
      const [pair, tone] = entry.split(':')
      const [from, to] = pair.split('>')
      return { from, to, tone: tone as Tone }
    })
    engineRef.current?.show(parsed)
  }, [hopsKey, scene])

  const { tone = 'mint' } = hop
  const count = hops.length
  useEffect(() => {
    let timer = 0
    const cancel = engineRef.current?.send(step.index, tone, () => {
      if (!step.auto || (!ambient && step.index === count - 1)) return
      timer = window.setTimeout(() => setStep((s) => ({ ...s, index: (s.index + 1) % count, run: s.run + 1 })), 700)
    })
    return () => { window.clearTimeout(timer); cancel?.() }
  }, [hopsKey, tone, count, step, ambient, scene])

  const playStep = (index: number) => setStep((s) => ({ index, auto: false, run: s.run + 1 }))
  const playRoute = (id: string) => {
    // volver a pulsar una ruta dinámica envía un pedido nuevo
    if (id === route.id && typeof route.hops === 'function') setAttempt((a) => a + 1)
    setRouteId(id)
    setStep((s) => ({ index: 0, auto: true, run: s.run + 1 }))
  }

  return (
    <div className={ambient ? 'scene scene-ambient' : 'scene'}>
      {!ambient && scene.routes.length > 1 && (
        <div className="route-tabs" role="group" aria-label="Elegir pedido">
          {scene.routes.map((r) => <button key={r.id} type="button" aria-pressed={r.id === route.id} onClick={() => playRoute(r.id)}>{r.label}</button>)}
        </div>
      )}
      <div className="stage" ref={stageRef}>
        {scene.nodes.map((node) => (
          <div key={node.id} className={`node-label tone-${node.tone ?? 'mint'}`} ref={(el) => { if (el) labelRefs.current.set(node.id, el); else labelRefs.current.delete(node.id) }}>
            <strong>{node.label}</strong>{node.sub && <span>{node.sub}</span>}
          </div>
        ))}
        {!ambient && hops.map((h, i) => (
          <button key={`${route.id}-${i}-${h.to}`} type="button" ref={(el) => { arrowRefs.current[i] = el }} className={`hop-arrow tone-${h.tone ?? 'mint'}`} aria-current={i === step.index ? 'step' : undefined} aria-label={`Paso ${i + 1}: ${h.say}`} onClick={() => playStep(i)}>{i + 1}</button>
        ))}
      </div>
      {!ambient && (
        <div className="caption">
          <p key={step.run} className={`tone-${tone}`} aria-live="polite"><b>{step.index + 1}/{count}</b> {hop.say}</p>
          <button type="button" onClick={() => playStep((step.index + 1) % count)}>Siguiente paso</button>
          <button type="button" onClick={() => playRoute(route.id)}>{typeof route.hops === 'function' ? 'Otro GET' : 'Repetir'}</button>
        </div>
      )}
    </div>
  )
}
