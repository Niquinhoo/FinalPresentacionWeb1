import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { animate, stagger } from 'animejs'
import type { Scene, SceneNode, Tone } from './scenes.ts'

const COLORS: Record<Tone, number> = { mint: 0x3bb393, yellow: 0xf9d276, coral: 0xe0714c }
// cuerpos pastel: se despegan del fondo oscuro; el tono saturado queda para LEDs, flechas y paquetes
const PASTEL: Record<Tone, number> = { mint: 0xa8e6d2, yellow: 0xffe4a8, coral: 0xffb9a6 }
const INK = 0x14201b
const LABEL_HEIGHT: Record<SceneNode['kind'], number> = { browser: 2.5, cluster: 3, db: 2.4, box: 1.9 }
const ISO = new THREE.Vector3(1, 1, 1).normalize()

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

type Engine = { send: (from: string, to: string, tone: Tone, onDone: () => void) => () => void; show: (pairs: [string, string][]) => void }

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
    root.add(new THREE.GridHelper(40, 40, 0x35574d, 0x232c29))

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

    const curveFor = (from: string, to: string) => {
      const a = new THREE.Vector3(...scene.nodes.find((n) => n.id === from)!.pos).setY(1)
      const b = new THREE.Vector3(...scene.nodes.find((n) => n.id === to)!.pos).setY(1)
      const mid = a.clone().lerp(b, 0.5)
      // el desvío lateral separa la ida de la vuelta
      const side = new THREE.Vector3(-(b.z - a.z), 0, b.x - a.x).normalize().multiplyScalar(0.9)
      mid.add(side).setY(2 + a.distanceTo(b) * 0.12)
      return new THREE.QuadraticBezierCurve3(a, mid, b)
    }

    const paths = new THREE.Group()
    const packet = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), new THREE.MeshBasicMaterial())
    packet.visible = false
    root.add(paths, packet)
    let curves: THREE.QuadraticBezierCurve3[] = []

    const disposeTree = (object: THREE.Object3D) => object.traverse((child) => {
      const mesh = child as THREE.Mesh
      mesh.geometry?.dispose()
      for (const material of [mesh.material].flat()) material?.dispose()
    })

    engineRef.current = {
      show(pairs) {
        disposeTree(paths)
        paths.clear()
        curves = pairs.map(([from, to]) => curveFor(from, to))
        for (const curve of curves) {
          paths.add(new THREE.Mesh(
            new THREE.TubeGeometry(curve, 48, 0.035, 8),
            new THREE.MeshBasicMaterial({ color: PASTEL.mint, transparent: true, opacity: 0.75 }),
          ))
          const head = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 16), new THREE.MeshBasicMaterial({ color: PASTEL.mint }))
          head.position.copy(curve.getPoint(0.84))
          head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(0.84))
          paths.add(head)
        }
      },
      send(from, to, tone, onDone) {
        const curve = curveFor(from, to)
        const progress = { t: 0 }
        packet.material.color.setHex(COLORS[tone])
        packet.visible = true
        let pulse: ReturnType<typeof animate> | undefined
        const travel = animate(progress, {
          t: 1,
          duration: reduced ? 1 : 1100,
          ease: 'inOutQuad',
          onUpdate: () => curve.getPoint(progress.t, packet.position),
          onComplete: () => {
            const target = groups.get(to)!
            if (!reduced) pulse = animate(target.scale, { x: [1.18, 1], y: [1.18, 1], z: [1.18, 1], duration: 450, ease: 'outBack' })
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
    // caja de cada nodo (baldosa + etiqueta) en espacio de cámara: define el encuadre ortográfico
    const view = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity }
    const corner = new THREE.Vector3()
    for (const n of scene.nodes) {
      for (const dx of [-1.5, 1.5]) for (const dz of [-1.5, 1.5]) for (const y of [0, LABEL_HEIGHT[n.kind] + 0.9]) {
        corner.set(n.pos[0] + dx, y, n.pos[2] + dz).applyMatrix4(camera.matrixWorldInverse)
        view.minX = Math.min(view.minX, corner.x); view.maxX = Math.max(view.maxX, corner.x)
        view.minY = Math.min(view.minY, corner.y); view.maxY = Math.max(view.maxY, corner.y)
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
      // margen para el arrastre y las flechas curvas
      let halfW = (view.maxX - view.minX) / 2 * 1.12
      let halfH = (view.maxY - view.minY) / 2 * 1.12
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
    const place = (element: HTMLElement, local: THREE.Vector3) => {
      point.copy(local).applyMatrix4(root.matrixWorld).project(camera)
      element.style.transform = `translate(-50%, -50%) translate(${(point.x + 1) / 2 * width}px, ${(1 - point.y) / 2 * height}px)`
    }
    let frame = 0
    const tick = (time: number) => {
      const angle = yaw + (reduced ? 0 : Math.sin(time / 4000) * 0.06)
      root.rotation.y = angle
      root.position.set(center.x - (center.x * Math.cos(angle) + center.z * Math.sin(angle)), 0, center.z - (center.z * Math.cos(angle) - center.x * Math.sin(angle)))
      root.updateMatrixWorld()
      if (!reduced) leds.forEach((led, i) => { (led.material as THREE.Material).opacity = 0.3 + 0.7 * Math.abs(Math.sin(time / 500 + i * 1.7)) })
      for (const node of scene.nodes) {
        const label = labelRefs.current.get(node.id)
        if (label) place(label, new THREE.Vector3(node.pos[0], LABEL_HEIGHT[node.kind] + 0.35, node.pos[2]))
      }
      curves.forEach((curve, i) => { const arrow = arrowRefs.current[i]; if (arrow) place(arrow, curve.getPoint(0.5)) })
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
  const hopsKey = hops.map((h) => `${h.from}>${h.to}`).join()
  useEffect(() => {
    engineRef.current?.show(hopsKey.split(',').map((pair) => pair.split('>') as [string, string]))
  }, [hopsKey, scene])

  const { from, to, tone = 'mint' } = hop
  const count = hops.length
  useEffect(() => {
    let timer = 0
    const cancel = engineRef.current?.send(from, to, tone, () => {
      if (!step.auto || (!ambient && step.index === count - 1)) return
      timer = window.setTimeout(() => setStep((s) => ({ ...s, index: (s.index + 1) % count, run: s.run + 1 })), 700)
    })
    return () => { window.clearTimeout(timer); cancel?.() }
  }, [from, to, tone, count, step, ambient, scene])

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
