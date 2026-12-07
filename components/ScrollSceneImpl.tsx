'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, MeshTransmissionMaterial } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import { useTheme } from './ThemeProvider'
import type { CalloutState } from './ScrollScene'

/* ---------------------------------------------------------------------------
 * ISO 8362-1 lyophilisation vial, revolved around Y.
 *
 * The contour is CLOSED: it runs up the outside, over the lip, and back down
 * the inside, so the lathe produces a vessel with a real wall thickness.
 * That single change is what makes the glass read as glass instead of as a
 * soap bubble — refraction needs two surfaces to bend light between.
 * -------------------------------------------------------------------------*/
const VIAL_CONTOUR: [number, number][] = [
  // outside, base → lip
  [0.0, -1.3],
  [0.4, -1.32],
  [0.6, -1.305],
  [0.675, -1.25],
  [0.7, -1.17],
  [0.7, 0.86],
  [0.696, 0.965],
  [0.663, 1.06],
  [0.6, 1.14],
  [0.51, 1.225],
  [0.445, 1.3],
  [0.425, 1.375],
  [0.42, 1.55],
  [0.472, 1.585],
  [0.472, 1.655],
  [0.442, 1.688],
  // inside, lip → base
  [0.332, 1.686],
  [0.302, 1.652],
  [0.3, 1.45],
  [0.318, 1.372],
  [0.375, 1.288],
  [0.462, 1.196],
  [0.545, 1.1],
  [0.588, 1.01],
  [0.6, 0.92],
  [0.6, -1.1],
  [0.582, -1.176],
  [0.51, -1.222],
  [0.3, -1.234],
  [0.0, -1.228],
]

/* Lyophilised cake: a porous puck that has pulled away from the wall as it
 * dried. Slightly domed, slightly under the inner radius. */
const CAKE_CONTOUR: [number, number][] = [
  [0.0, -1.222],
  [0.4, -1.226],
  [0.53, -1.21],
  [0.552, -1.16],
  [0.552, -0.78],
  [0.535, -0.735],
  [0.46, -0.706],
  [0.26, -0.694],
  [0.0, -0.688],
]

function toVec2(pairs: [number, number][]) {
  return pairs.map(([x, y]) => new THREE.Vector2(x, y))
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3)
}

/** Deterministic PRNG so the debris pattern is identical on every load. */
function mulberry32(seed: number) {
  let s = seed
  return () => {
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * The vial's wall, cut into curved glass shards.
 *
 * Each shard is a lathe over a short arc of the real vial profile, so the
 * fragments are actual pieces of this bottle — curved, tapered at the
 * shoulder — rather than generic debris. Geometry is recentred on its own
 * centroid so a shard tumbles about itself instead of orbiting the vial axis.
 */
interface Shard {
  geometry: THREE.BufferGeometry
  origin: THREE.Vector3
  dir: THREE.Vector3
  spin: THREE.Vector3
  reach: number
}

/** Six rings up the wall, nine pieces around: 54 fragments, each small enough
 *  to read as broken glass rather than a falling panel. */
const SHARD_BANDS: { y0: number; y1: number; r0: number; r1: number }[] = [
  { y0: -1.17, y1: -0.76, r0: 0.7, r1: 0.7 },
  { y0: -0.76, y1: -0.35, r0: 0.7, r1: 0.7 },
  { y0: -0.35, y1: 0.06, r0: 0.7, r1: 0.7 },
  { y0: 0.06, y1: 0.47, r0: 0.7, r1: 0.7 },
  { y0: 0.47, y1: 0.88, r0: 0.7, r1: 0.7 },
  { y0: 0.88, y1: 1.26, r0: 0.68, r1: 0.46 },
]
const SHARD_SECTORS = 9

function useShards(): Shard[] {
  return useMemo(() => {
    const rand = mulberry32(11)
    const out: Shard[] = []
    const arc = (Math.PI * 2) / SHARD_SECTORS

    for (const band of SHARD_BANDS) {
      for (let s = 0; s < SHARD_SECTORS; s++) {
        const thetaStart = s * arc + rand() * 0.06
        const thetaLen = arc * (0.82 + rand() * 0.12)
        const pts = [
          new THREE.Vector2(band.r0, band.y0),
          new THREE.Vector2((band.r0 + band.r1) / 2, (band.y0 + band.y1) / 2),
          new THREE.Vector2(band.r1, band.y1),
        ]
        const g = new THREE.LatheGeometry(pts, 5, thetaStart, thetaLen)
        g.computeBoundingSphere()
        const c = g.boundingSphere!.center.clone()
        g.translate(-c.x, -c.y, -c.z)

        const mid = thetaStart + thetaLen / 2
        const dir = new THREE.Vector3(Math.sin(mid), 0, Math.cos(mid))
        // a little vertical spread so the field opens rather than forming a ring
        dir.y = (c.y / 1.3) * 0.5 + (rand() - 0.5) * 0.5
        dir.normalize()

        out.push({
          geometry: g,
          origin: c,
          dir,
          spin: new THREE.Vector3(
            (rand() - 0.5) * 5,
            (rand() - 0.5) * 5,
            (rand() - 0.5) * 5
          ),
          reach: 1.9 + rand() * 3.1,
        })
      }
    }
    return out
  }, [])
}

function Shards({
  explodeRef,
  isDark,
}: {
  explodeRef: RefObject<number>
  isDark: boolean
}) {
  const shards = useShards()
  const group = useRef<THREE.Group>(null!)

  // One material instance shared by every shard: a single opacity value drives
  // the whole field, and 24 meshes cost one material upload instead of 24.
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        // On paper, near-white glass on a near-white ground disappears; the
        // light-mode fragments carry a cool grey tint so they read as glass
        // against the page instead of as faint ghosts.
        color: isDark ? '#e4ebef' : '#9fadb3',
        roughness: 0.06,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        // Glass fragments are mostly edge and highlight, not surface. Low base
        // opacity plus a strong environment response is what separates broken
        // glass from falling paper.
        envMapIntensity: isDark ? 2.6 : 2.2,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [isDark]
  )
  const matRef = { current: material }

  useFrame(() => {
    const e = explodeRef.current ?? 0
    const g = group.current
    if (!g) return
    g.visible = e > 0.001
    if (!g.visible) return

    const ee = easeOutCubic(e)
    if (matRef.current) {
      // in fast as the wall lets go, out slowly as the field disperses
      const fadeIn = Math.min(1, e / 0.06)
      const fadeOut = 1 - Math.max(0, Math.min(1, (e - 0.55) / 0.45))
      matRef.current.opacity = fadeIn * fadeOut * (isDark ? 0.55 : 0.82)
    }

    for (let i = 0; i < shards.length; i++) {
      const s = shards[i]
      const m = g.children[i] as THREE.Mesh
      if (!m) continue
      m.position.set(
        s.origin.x + s.dir.x * s.reach * ee,
        s.origin.y + s.dir.y * s.reach * ee,
        s.origin.z + s.dir.z * s.reach * ee
      )
      m.rotation.set(s.spin.x * ee, s.spin.y * ee, s.spin.z * ee)
    }
  })

  return (
    <group ref={group} visible={false}>
      {shards.map((s, i) => (
        <mesh key={i} geometry={s.geometry} material={material} position={s.origin} />
      ))}
    </group>
  )
}

/**
 * The lyophilised cake, dispersing with the glass.
 *
 * Instanced so 90 grains cost one draw call. They start inside the cake's real
 * volume at the base of the vial and drift outward and downward — powder
 * behaves differently from glass, and having both makes the break read as this
 * specific object rather than a generic particle burst.
 */
function Powder({
  explodeRef,
  isDark,
}: {
  explodeRef: RefObject<number>
  isDark: boolean
}) {
  const COUNT = 90
  const ref = useRef<THREE.InstancedMesh>(null!)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const grains = useMemo(() => {
    const rand = mulberry32(29)
    return Array.from({ length: COUNT }, () => {
      const a = rand() * Math.PI * 2
      const r = Math.sqrt(rand()) * 0.5
      const origin = new THREE.Vector3(
        Math.cos(a) * r,
        -1.2 + rand() * 0.5,
        Math.sin(a) * r
      )
      const dir = new THREE.Vector3(
        Math.cos(a) * (0.6 + rand()),
        (rand() - 0.35) * 1.2,
        Math.sin(a) * (0.6 + rand())
      ).normalize()
      return { origin, dir, reach: 1.8 + rand() * 3.2, size: 0.018 + rand() * 0.03 }
    })
  }, [])

  useFrame(() => {
    const e = explodeRef.current ?? 0
    const m = ref.current
    if (!m) return
    m.visible = e > 0.001
    if (!m.visible) return

    const ee = easeOutCubic(e)
    const mat = m.material as THREE.MeshStandardMaterial
    const fadeIn = Math.min(1, e / 0.08)
    mat.opacity = fadeIn * (1 - Math.max(0, Math.min(1, (e - 0.5) / 0.5)))

    for (let i = 0; i < grains.length; i++) {
      const g = grains[i]
      dummy.position.set(
        g.origin.x + g.dir.x * g.reach * ee,
        g.origin.y + g.dir.y * g.reach * ee,
        g.origin.z + g.dir.z * g.reach * ee
      )
      dummy.rotation.set(ee * 4 * g.size * 30, ee * 3, 0)
      dummy.scale.setScalar(g.size)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, COUNT]} visible={false}>
      <tetrahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color={isDark ? '#eceee8' : '#fbfcf8'}
        roughness={0.95}
        metalness={0}
        transparent
        opacity={0}
        depthWrite={false}
      />
    </instancedMesh>
  )
}

/** True once the webfonts have loaded, so canvas textures can use them. */
function useFontsReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let live = true
    document.fonts.ready.then(() => live && setReady(true))
    return () => {
      live = false
    }
  }, [])
  return ready
}

/* ---------------------------------------------------------------------------
 * Procedural label.
 *
 * The label wraps LABEL_WRAP radians of the vial, but a camera only ever sees
 * roughly the front 110°. So the texture is laid out in three zones: the
 * readable front panel occupies exactly the fraction of the texture that maps
 * to that visible arc (PANEL_U0..PANEL_U1), and the barcode and legal line sit
 * in the wrap-around zones either side, where a real label puts them.
 *
 * Spread the same copy evenly across the full width and the compound name
 * alone bends ~90° around the bottle, which is unreadable from any angle.
 * -------------------------------------------------------------------------*/
const LABEL_WRAP = Math.PI * 1.6 // 288° of circumference
const PANEL_U0 = 0.31
const PANEL_U1 = 0.69

function useLabelTexture(signal: string, fontsReady: boolean) {
  return useMemo(() => {
    // next/font generates a hashed family name and binds it to a CSS variable;
    // the literal strings "Archivo" and "ui-monospace" are NOT registered, so
    // a canvas asking for them silently draws Helvetica and Menlo. Read the
    // resolved families off the document instead, and only after the fonts
    // have actually loaded.
    const root =
      typeof window !== 'undefined' ? getComputedStyle(document.documentElement) : null
    const display =
      root?.getPropertyValue('--ff-display').trim() || 'system-ui, sans-serif'
    const mono = root?.getPropertyValue('--ff-mono').trim() || 'ui-monospace, monospace'

    const W = 2048
    const H = 620
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const g = c.getContext('2d')!

    const x0 = W * PANEL_U0
    const x1 = W * PANEL_U1
    const pad = 46

    // paper
    g.fillStyle = '#f8f9f5'
    g.fillRect(0, 0, W, H)

    // signal rule along the head of the whole label
    g.fillStyle = signal
    g.fillRect(0, 30, W, 9)
    g.fillStyle = '#c8ccc3'
    g.fillRect(0, H - 34, W, 3)

    // ---- front panel -----------------------------------------------------
    g.fillStyle = '#7d838b'
    g.font = `500 26px ${mono}`
    g.fillText('PEPTIDERESEARCH.RO', x0 + pad, 112)

    g.fillStyle = '#14161a'
    g.font = `700 104px ${display}`
    g.fillText('BPC-157', x0 + pad - 6, 218)

    g.font = `500 40px ${display}`
    g.fillStyle = '#545a62'
    g.fillText('10 mg · liofilizat', x0 + pad, 276)

    // Purity and lot are BLANK by design. No lot in the catalogue has been
    // analysed at a figure this label could print, and a number invented here
    // is an invented commercial claim rendered as product labelling — the one
    // thing on this page a buyer could catch us fabricating. They stay as
    // rules until real per-lot documents exist.
    const rows: [string, string][] = [
      ['PURITATE', '—'],
      ['LOT', '—'],
      ['STOCARE', '−20 °C'],
    ]
    let y = 356
    for (const [k, v] of rows) {
      g.strokeStyle = '#d6d9d1'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(x0 + pad, y + 14)
      g.lineTo(x1 - pad, y + 14)
      g.stroke()
      g.fillStyle = '#7d838b'
      g.font = `500 25px ${mono}`
      g.fillText(k, x0 + pad, y)
      g.fillStyle = '#14161a'
      g.font = `600 29px ${mono}`
      g.fillText(v, x0 + pad + 250, y)
      y += 62
    }

    g.fillStyle = '#7d838b'
    g.font = `500 22px ${mono}`
    g.fillText('RESEARCH USE ONLY', x0 + pad, H - 70)

    // ---- left wrap: printed identifier field, blank until lots exist -----
    g.fillStyle = '#14161a'
    for (let i = 0; i < 58; i++) {
      const w = 4 + ((i * 37) % 4) * 3
      if (i % 3 !== 2) g.fillRect(150 + i * 7.4, 190, w, 150)
    }
    g.fillStyle = '#7d838b'
    g.font = `500 24px ${mono}`
    g.fillText('LOT / / —', 150, 390)

    // ---- right wrap: the legal line, continued round the side -----------
    g.fillStyle = '#545a62'
    g.font = `500 26px ${mono}`
    g.fillText('NOT FOR HUMAN CONSUMPTION · 18+', x1 + pad, 218)
    g.fillStyle = '#7d838b'
    g.font = `500 24px ${mono}`
    g.fillText('A SE PĂSTRA LA −20 °C', x1 + pad, 270)
    g.fillText('PEPTIDERESEARCH.RO', x1 + pad, 322)

    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    return tex
    // fontsReady is a dependency so the label redraws once the real
    // faces have loaded, replacing the first-paint fallback render.
  }, [signal, fontsReady])
}

/**
 * The page's own graph paper, as a texture the glass can refract.
 *
 * A transmission material samples the WebGL scene, and this canvas is
 * transparent over DOM — so the vial had nothing behind it and rendered as a
 * flat opaque cylinder. Feeding the graticule in as the transmission
 * background means the grid visibly bends through the glass wall: the
 * specimen reads as glass, its edges are drawn by refraction rather than by
 * darkening it, and what it refracts is the record's own material.
 */
function useGraticuleTexture(isDark: boolean) {
  return useMemo(() => {
    // One cell, tiled. A single-cell texture lets the caller set an exact
    // pitch in CSS pixels via `repeat`, instead of hoping a baked grid lands
    // near the right size.
    const S = 128
    const c = document.createElement('canvas')
    c.width = S
    c.height = S
    const g = c.getContext('2d')!

    g.fillStyle = isDark ? '#0f1113' : '#edeee9'
    g.fillRect(0, 0, S, S)

    // Deliberately higher contrast than the CSS graticule. Refraction through
    // 0.34 of wall thickness plus backside blur eats most of an 8-level
    // difference; the grid has to survive that to be visible inside the glass.
    // Dark mode needs far more line contrast than light: the glass refracts
    // whatever is behind it, and a near-black backdrop turns the vial's empty
    // volume into what reads as black liquid sitting above the white powder.
    // Brighter rules give the interior something to resolve.
    g.strokeStyle = isDark ? '#4e555d' : '#c6cabf'
    g.lineWidth = isDark ? 3 : 2.4
    g.beginPath()
    g.moveTo(1.5, 0)
    g.lineTo(1.5, S)
    g.moveTo(0, 1.5)
    g.lineTo(S, 1.5)
    g.stroke()

    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.anisotropy = 4
    return tex
  }, [isDark])
}

/**
 * A real backdrop plane, sized to fill the frustum at its own depth.
 *
 * `MeshTransmissionMaterial` refracts SCENE GEOMETRY. Handing it a texture via
 * the material's `background` prop did not survive the backside pass — the
 * vial rendered as a flat plateau with no periodic structure inside the wall
 * at all. An actual mesh behind the object does land, and it makes the vial
 * lighter than the page rather than darker, because there is something bright
 * behind it instead of black cards beside it.
 *
 * The grid pitch is matched to the CSS graticule's 96px so the two read as one
 * continuous sheet of graph paper across the hero.
 */
function Backdrop({ isDark }: { isDark: boolean }) {
  const tex = useGraticuleTexture(isDark)
  const { viewport, camera, size } = useThree()
  const Z = -3.2

  const { w, h } = useMemo(() => {
    const cam = camera as THREE.PerspectiveCamera
    const dist = cam.position.z - Z
    const height = 2 * Math.tan((cam.fov * Math.PI) / 180 / 2) * dist
    return { w: height * (size.width / size.height), h: height }
  }, [camera, size.width, size.height, viewport])

  // One texture cell per 96 CSS px of screen, matching the DOM graticule.
  const repeatX = size.width / 96
  const repeatY = size.height / 96
  tex.repeat.set(repeatX, repeatY)
  // Texture v runs bottom-up while the CSS grid is laid out from the top, so
  // the vertical phase is shifted to put a line on the viewport's top edge.
  // Without this the two grids sit half a cell apart and the crossfade as the
  // stage fades out is visible as the whole page jittering sideways.
  tex.offset.set(0, Math.ceil(repeatY) - repeatY)
  tex.needsUpdate = true

  return (
    <mesh position={[0, 0, Z]} renderOrder={-1}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} toneMapped={false} depthWrite={false} />
    </mesh>
  )
}

/* Chalky, porous surface for the cake — a lyophilised plug is matte and
 * granular, and a smooth white cylinder reads as plastic. */
function useCakeBump() {
  return useMemo(() => {
    const S = 256
    const c = document.createElement('canvas')
    c.width = S
    c.height = S
    const g = c.getContext('2d')!
    const img = g.createImageData(S, S)
    for (let i = 0; i < S * S; i++) {
      const v = 150 + Math.random() * 105
      img.data[i * 4] = v
      img.data[i * 4 + 1] = v
      img.data[i * 4 + 2] = v
      img.data[i * 4 + 3] = 255
    }
    g.putImageData(img, 0, 0)
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(4, 4)
    return tex
  }, [])
}

/* Anchors sit on the vial's axis so a leader line never swings as the object
 * turns; the scene reports the silhouette radius separately and the DOM starts
 * each line at the glass. Order must match CALLOUT_LABELS in ScrollScene. */
const ANCHORS: [number, number, number][] = [
  [0, 1.78, 0], // flip-off seal
  [0, 1.44, 0], // stopper
  [0, 0.3, 0], // glass wall
  [0, -0.95, 0], // cake
]
/** Silhouette half-width used to offset each leader off the glass. */
const ANCHOR_RADII = [0.36, 0.5, 0.74, 0.74]

function Vial({
  pageRef,
  explodeRef,
  calloutsRef,
  signal,
  isDark,
}: {
  pageRef: RefObject<number>
  explodeRef: RefObject<number>
  calloutsRef: RefObject<CalloutState[]>
  signal: string
  isDark: boolean
}) {
  const group = useRef<THREE.Group>(null!)
  const intact = useRef<THREE.Group>(null!)
  const { viewport, size, camera } = useThree()
  // Measured in CSS pixels, not world units: world width depends on the
  // camera's fov and distance, so a world-unit threshold silently breaks the
  // moment the lens changes. This matches the `lg` breakpoint the DOM uses.
  const isNarrow = size.width < 1024

  const vialGeo = useMemo(() => toVec2(VIAL_CONTOUR), [])
  const cakeGeo = useMemo(() => toVec2(CAKE_CONTOUR), [])
  const fontsReady = useFontsReady()
  const label = useLabelTexture(signal, fontsReady)
  const cakeBump = useCakeBump()

  // Damped scroll. The raw ref jumps with every wheel tick; the vial is a
  // heavy glass object and has to move like one.
  const p = useRef(0)
  const vA = useMemo(() => new THREE.Vector3(), [])
  const vB = useMemo(() => new THREE.Vector3(), [])
  const camRight = useMemo(() => new THREE.Vector3(), [])

  const reduced = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  )

  useFrame((state, dt) => {
    if (!group.current) return
    const target = pageRef.current
    // frame-rate-independent exponential damping
    p.current += (target - p.current) * (1 - Math.exp(-6 * Math.min(dt, 0.1)))
    const s = p.current
    const t = reduced ? 0 : state.clock.elapsedTime

    // Sit the vial at ~58% of the viewport width so the leader-line column has
    // room to its right; centred and smaller once the layout stacks.
    const baseX = isNarrow ? 0 : viewport.width * 0.08
    // Narrow: sized and raised to sit inside the 34vh band the mobile hero
    // reserves, so the record header starts clear of the glass.
    const baseY = isNarrow ? 1.06 : -0.18

    // Scroll drives the presentation turn. At rest the vial SWAYS rather than
    // spins: a continuous rotation keeps turning the printed label away from
    // the reader, and the label is the most persuasive surface on the object.
    // A slow ±18° sway keeps it live and keeps it legible.
    // The vial turns slowly and continuously at rest — it never parks — and
    // scroll adds to that same rotation rather than replacing it, so the break
    // happens from whatever position the object is actually in.
    const spin = reduced ? 0 : t * 0.16
    group.current.rotation.y = spin + s * Math.PI * 1.35
    group.current.rotation.x = s * 0.26 + (reduced ? 0 : Math.sin(t * 0.23) * 0.03)
    group.current.rotation.z = -s * 0.14 + (reduced ? 0 : Math.sin(t * 0.19) * 0.012)
    group.current.position.x = baseX - s * (isNarrow ? 0 : 0.5)
    group.current.position.y =
      baseY - s * 1.1 + (reduced ? 0 : Math.sin(t * 0.45) * 0.02)
    const scale = (isNarrow ? 0.3 : 0.64) - s * 0.06
    group.current.scale.setScalar(scale)

    // Hand the object over to the shards: the intact vial dissolves quickly
    // while the fragments expand out of the same transform.
    const e = explodeRef.current ?? 0
    const vis = Math.max(0, 1 - e / 0.28)
    if (intact.current) {
      intact.current.visible = vis > 0.01
      intact.current.traverse((o) => {
        const mesh = o as THREE.Mesh
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined
        if (!mat) return
        for (const m of Array.isArray(mat) ? mat : [mat]) {
          m.transparent = true
          m.opacity = vis
        }
      })
    }

    // Project each anchor, plus a point one silhouette-radius along the
    // camera's right vector, so the DOM knows where the glass edge is.
    const out = calloutsRef.current
    if (out) {
      const fade = Math.max(0, 1 - s / 0.14)
      camera.matrixWorld.extractBasis(camRight, vB, vB)
      for (let i = 0; i < ANCHORS.length; i++) {
        vA.set(...ANCHORS[i])
        group.current.localToWorld(vA)
        vB.copy(camRight).multiplyScalar(ANCHOR_RADII[i] * scale).add(vA)
        vA.project(camera)
        vB.project(camera)
        const o = out[i]
        o.x = (vA.x * 0.5 + 0.5) * size.width
        o.y = (-vA.y * 0.5 + 0.5) * size.height
        o.r = Math.abs(vB.x - vA.x) * 0.5 * size.width
        o.opacity = isNarrow ? 0 : fade
      }
    }
  })

  const glassTint = isDark ? '#dfe6ea' : '#eef4f2'

  return (
    <group ref={group}>
      {/* Everything that makes up the intact bottle. Fades out as the shards
          take over, so the break reads as this object coming apart rather than
          one object being swapped for another. */}
      <group ref={intact}>
      {/* borosilicate body */}
      <mesh>
        <latheGeometry args={[vialGeo, 72]} />
        <MeshTransmissionMaterial
          samples={10}
          resolution={1024}
          backside
          backsideThickness={0.08}
          backsideResolution={512}
          thickness={0.16}
          ior={1.473}
          roughness={0.02}
          chromaticAberration={0.018}
          anisotropicBlur={0}
          distortion={0.0}
          temporalDistortion={0.0}
          attenuationDistance={6}
          attenuationColor={glassTint}
          color="#ffffff"
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={1.15}
        />
      </mesh>

      {/* lyophilised cake */}
      <mesh>
        <latheGeometry args={[cakeGeo, 48]} />
        <meshStandardMaterial
          color={isDark ? '#eceee8' : '#fbfcf8'}
          roughness={0.98}
          metalness={0}
          bumpMap={cakeBump}
          bumpScale={0.35}
        />
      </mesh>

      {/* bromobutyl stopper, seen through the neck */}
      <mesh position={[0, 1.43, 0]}>
        <cylinderGeometry args={[0.298, 0.298, 0.3, 32]} />
        <meshStandardMaterial color="#4a4f55" roughness={0.92} metalness={0.02} />
      </mesh>

      {/* aluminium crimp seal */}
      <mesh position={[0, 1.63, 0]}>
        <cylinderGeometry args={[0.487, 0.487, 0.19, 48, 1, true]} />
        <meshStandardMaterial
          color="#c6cace"
          metalness={1}
          roughness={0.26}
          side={THREE.DoubleSide}
          envMapIntensity={1.4}
        />
      </mesh>
      {/* rolled lower edge of the crimp */}
      <mesh position={[0, 1.545, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.478, 0.022, 12, 48]} />
        <meshStandardMaterial color="#b9bec3" metalness={1} roughness={0.32} />
      </mesh>
      {/* crimp shoulder */}
      <mesh position={[0, 1.723, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.352, 0.487, 48]} />
        <meshStandardMaterial
          color="#cfd3d7"
          metalness={1}
          roughness={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* flip-off button — the one place the signal colour touches the object */}
      <mesh position={[0, 1.742, 0]}>
        <cylinderGeometry args={[0.352, 0.352, 0.048, 40]} />
        <meshStandardMaterial color={signal} roughness={0.42} metalness={0.08} />
      </mesh>
      <mesh position={[0, 1.767, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.33, 0.018, 10, 40]} />
        <meshStandardMaterial color={signal} roughness={0.42} metalness={0.08} />
      </mesh>

      {/* Printed label. Rotated by half its wrap so the texture's centre — the
          front panel — lands square on the camera; the seam falls at the back. */}
      <mesh position={[0, 0.03, 0]} rotation={[0, -LABEL_WRAP / 2, 0]}>
        <cylinderGeometry args={[0.706, 0.706, 1.2, 72, 1, true, 0, LABEL_WRAP]} />
        <meshStandardMaterial
          map={label}
          roughness={0.78}
          metalness={0}
          side={THREE.DoubleSide}
          envMapIntensity={0.55}
        />
      </mesh>
      </group>

      {/* The wall, in pieces. Lives inside the same group, so it inherits the
          vial's exact position and rotation and breaks from where it stands. */}
      <Shards explodeRef={explodeRef} isDark={isDark} />
      <Powder explodeRef={explodeRef} isDark={isDark} />
    </group>
  )
}

export default function ScrollSceneImpl({
  pageRef,
  explodeRef,
  calloutsRef,
  running,
}: {
  pageRef: RefObject<number>
  explodeRef: RefObject<number>
  calloutsRef: RefObject<CalloutState[]>
  running: boolean
}) {
  const { resolved } = useTheme()
  const isDark = resolved === 'dark'
  const signal = isDark ? '#8b74ff' : '#3a1dd1'

  return (
    <Canvas
      camera={{ position: [0, 0.15, 6.2], fov: 34 }}
      frameloop={running ? 'always' : 'never'}
      dpr={[1, 1.6]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: isDark ? 1.5 : 1.0,
      }}
      style={{ background: 'transparent', display: 'block', width: '100%', height: '100%' }}
    >
      {/* A product-shot rig, built from lightformers so it needs no HDR fetch.
          The two tall side strips are what give glass its readable edges. */}
      <Environment resolution={256}>
        <color attach="background" args={[isDark ? '#0b0c0e' : '#d8dad4']} />
        <Lightformer
          intensity={isDark ? 2.6 : 3.4}
          form="rect"
          position={[0, 4.2, 2.4]}
          rotation={[-Math.PI / 2.4, 0, 0]}
          scale={[8, 5, 1]}
          color="#ffffff"
        />
        <Lightformer
          intensity={isDark ? 3.4 : 2.6}
          form="rect"
          position={[-3.4, 0.4, 1.6]}
          rotation={[0, Math.PI / 2.6, 0]}
          scale={[0.7, 6, 1]}
          color="#ffffff"
        />
        <Lightformer
          intensity={isDark ? 3.0 : 2.2}
          form="rect"
          position={[3.4, 0.2, 1.4]}
          rotation={[0, -Math.PI / 2.6, 0]}
          scale={[0.55, 6, 1]}
          color="#ffffff"
        />
        {/* Neutral fill from behind. This was tinted with the signal colour
            and read as a UV rim glow around the whole silhouette — a glow is
            a glow whatever its source, and this world does not have them. */}
        <Lightformer
          intensity={isDark ? 0.7 : 0.45}
          form="rect"
          position={[0, 0.2, -4]}
          rotation={[0, Math.PI, 0]}
          scale={[6, 6, 1]}
          color="#ffffff"
        />
        {/* top strip: gives the aluminium crimp something bright to reflect */}
        <Lightformer
          intensity={isDark ? 3.2 : 3.8}
          form="rect"
          position={[0.6, 3.2, 0.4]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[2.4, 2.4, 1]}
          color="#ffffff"
        />
        {/* A soft floor tone so the metals have a horizon to sit against.
            This used to be near-black, alongside two black gobo cards either
            side of the object. Those existed only to darken the vial enough to
            manufacture a silhouette — which is what made it read as grey
            plastic sitting on pale paper instead of glass. Edges now come from
            the graticule refracting through the wall (see `background` on the
            transmission material), which is both truer and native to the
            record world. */}
        <mesh scale={[24, 24, 24]} rotation={[Math.PI / 2, 0, 0]} position={[0, -3, 0]}>
          <planeGeometry />
          <meshBasicMaterial color={isDark ? '#141619' : '#9aa094'} />
        </mesh>
      </Environment>

      <ambientLight intensity={isDark ? 0.62 : 0.48} />
      <directionalLight position={[3.5, 5, 4]} intensity={isDark ? 1.35 : 1.6} />
      <directionalLight position={[-4, 1.5, 2]} intensity={0.3} color="#ffffff" />

      <Backdrop isDark={isDark} />

      <group position={[0, -0.05, 0]}>
        <Vial
          pageRef={pageRef}
          explodeRef={explodeRef}
          calloutsRef={calloutsRef}
          signal={signal}
          isDark={isDark}
        />
      </group>
    </Canvas>
  )
}
