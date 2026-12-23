import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GARMENT_SLOTS, slotFor, type GarmentSlot } from '../lib/model3d.ts'
import type { Item } from '../lib/types.ts'

type Gender = 'female' | 'male'

const ROUGHNESS: Record<GarmentSlot, number> = {
  tee: 0.9, longsleeve: 0.92, shirt: 0.85, jeans: 0.9, trousers: 0.88,
  joggers: 0.92, coat: 0.95, sneakers: 0.5, loafers: 0.42, bag: 0.55,
}

const cache = new Map<Gender, GLTF>()

function loadModel(gender: Gender): Promise<GLTF> {
  const hit = cache.get(gender)
  if (hit) return Promise.resolve(hit)
  const url = `${import.meta.env.BASE_URL}models/${gender}.glb`
  return new GLTFLoader().loadAsync(url).then((gltf) => {
    cache.set(gender, gltf)
    return gltf
  })
}

const isGarment = (name: string): name is GarmentSlot =>
  (GARMENT_SLOTS as string[]).includes(name)

/** Interactive 3D try-on: the look's pieces worn on a person, recoloured to the wardrobe items. */
export function Model3D({ pieces }: { pieces: Item[] }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const dressRef = useRef<(() => void) | null>(null)
  const [gender, setGender] = useState<Gender>('female')
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const piecesRef = useRef(pieces)
  piecesRef.current = pieces

  // Recolour whenever the look changes; the scene itself is built once per gender.
  useEffect(() => {
    dressRef.current?.()
  }, [pieces])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setStatus('error')
      return
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.domElement.className = 'block h-full w-full touch-none'
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200)

    scene.add(new THREE.HemisphereLight(0xffffff, 0xdcd4c8, 0.85))
    const key = new THREE.DirectionalLight(0xffffff, 2.4)
    key.position.set(4.5, 13, 6)
    key.castShadow = true
    key.shadow.mapSize.set(2048, 2048)
    key.shadow.camera.left = -11
    key.shadow.camera.right = 11
    key.shadow.camera.top = 14
    key.shadow.camera.bottom = -14
    key.shadow.camera.near = 1
    key.shadow.camera.far = 45
    key.shadow.bias = -0.0004
    key.shadow.normalBias = 0.03
    scene.add(key)
    const fill = new THREE.DirectionalLight(0xeef2ff, 0.7)
    fill.position.set(-6, 4, -3)
    scene.add(fill)

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(18, 48),
      new THREE.ShadowMaterial({ opacity: 0.16 }),
    )
    ground.rotation.x = -Math.PI / 2
    ground.position.y = 0.01
    ground.receiveShadow = true
    scene.add(ground)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    controls.autoRotate = true
    controls.autoRotateSpeed = 0.9
    controls.addEventListener('start', () => {
      controls.autoRotate = false
    })

    let model: THREE.Group | null = null

    const dress = () => {
      if (!model) return
      const wanted = new Map<GarmentSlot, string>()
      for (const piece of piecesRef.current) wanted.set(slotFor(piece), piece.color)
      model.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh) || !isGarment(obj.name)) return
        const hex = wanted.get(obj.name)
        obj.visible = Boolean(hex)
        if (hex) {
          const mat = obj.material as THREE.MeshStandardMaterial
          mat.color.set(hex)
          // Near-black keeps some detail under studio light instead of flattening to a silhouette.
          if (Math.max(mat.color.r, mat.color.g, mat.color.b) < 0.09) {
            mat.color.lerp(new THREE.Color('#333336'), 0.35)
          }
        }
      })
    }
    dressRef.current = dress

    const frame = () => {
      if (!model) return
      const box = new THREE.Box3().setFromObject(model)
      const size = box.getSize(new THREE.Vector3())
      const center = box.getCenter(new THREE.Vector3())
      model.position.set(-center.x, -box.min.y, -center.z)
      const fitH = size.y / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
      const dist = fitH * 1.16
      camera.position.set(dist * 0.26, size.y * 0.56, dist * 0.97)
      controls.target.set(0, size.y * 0.52, 0)
      controls.minDistance = dist * 0.45
      controls.maxDistance = dist * 2.4
      controls.minPolarAngle = Math.PI * 0.14
      controls.maxPolarAngle = Math.PI * 0.56
      controls.update()
    }

    let cancelled = false
    setStatus('loading')
    loadModel(gender)
      .then((gltf) => {
        if (cancelled) return
        const root = gltf.scene.clone(true)
        root.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return
          obj.castShadow = true
          obj.receiveShadow = true
          if (isGarment(obj.name)) {
            obj.material = new THREE.MeshStandardMaterial({
              color: 0xffffff,
              roughness: ROUGHNESS[obj.name],
              metalness: 0,
            })
          } else if (obj.name === 'hair' || obj.name === 'brows' || obj.name === 'lashes') {
            const mat = (obj.material as THREE.MeshStandardMaterial).clone()
            mat.alphaTest = 0.45
            mat.side = THREE.DoubleSide
            obj.material = mat
            obj.castShadow = false
          } else if (obj.name === 'eyes') {
            obj.castShadow = false
          }
        })
        model = root
        scene.add(root)
        dress()
        frame()
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })

    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    resize()

    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      controls.update()
      renderer.render(scene, camera)
    }
    tick()

    return () => {
      cancelled = true
      dressRef.current = null
      cancelAnimationFrame(raf)
      observer.disconnect()
      controls.dispose()
      if (model) {
        scene.remove(model)
        model.traverse((obj) => {
          if (obj instanceof THREE.Mesh && (isGarment(obj.name) || obj.name === 'hair' || obj.name === 'brows' || obj.name === 'lashes')) {
            ;(obj.material as THREE.Material).dispose()
          }
        })
      }
      ground.geometry.dispose()
      ;(ground.material as THREE.Material).dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [gender])

  return (
    <div className="relative h-full w-full">
      <div ref={hostRef} className="absolute inset-0" />
      <div className="absolute top-3 right-3 flex border border-line bg-paper/90 backdrop-blur">
        {(['female', 'male'] as Gender[]).map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={gender === g}
            onClick={() => setGender(g)}
            className={`min-h-9 px-3.5 text-sm font-medium transition-colors duration-200 ${
              gender === g ? 'bg-ink text-white' : 'hover:bg-tile'
            }`}
          >
            {g === 'female' ? 'Ayol' : 'Erkak'}
          </button>
        ))}
      </div>
      {status === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center text-soft">Model yuklanmoqda…</div>
      )}
      {status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center">
          <p className="font-medium">3D modelni yuklab bo‘lmadi</p>
          <p className="text-soft">Brauzeringiz WebGL ni qo‘llab-quvvatlashini tekshirib, qayta urinib ko‘ring.</p>
        </div>
      )}
      {status === 'ready' && (
        <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-sm text-soft">
          Tortib aylantiring · g‘ildirak bilan yaqinlashtiring
        </p>
      )}
    </div>
  )
}
