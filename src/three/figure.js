// The builder: a small toon-shaded figure, its five armor plates and the props
// for each chapter. Everything is built from primitives at load time (no model
// files to download). Units: the figure is about 2.05 tall, feet at y = 0,
// facing +z. Joint groups sit at the joint so rotating them bends the limb.
import {
	Group,
	Mesh,
	MeshToonMaterial,
	MeshBasicMaterial,
	ShaderMaterial,
	SphereGeometry,
	CapsuleGeometry,
	CylinderGeometry,
	TorusGeometry,
	ConeGeometry,
	CircleGeometry,
	RingGeometry,
	PlaneGeometry,
	ExtrudeGeometry,
	Shape,
	Path,
	DataTexture,
	RedFormat,
	NearestFilter,
	CanvasTexture,
	SRGBColorSpace,
	Sprite,
	SpriteMaterial,
	Color,
	Vector3,
	BackSide,
	DoubleSide,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export const PALETTE = {
	skin: '#b67b57',
	hair: '#1d1612',
	tee: '#35536f',
	pants: '#3d3833',
	shoe: '#efe9df',
	sole: '#2b2622',
	eye: '#1d1612',
	mouth: '#7a3b2e',
	red: '#b5262c',
	gold: '#d8a645',
	silver: '#cfd2d4',
	turquoise: '#2fb3a0',
	wood: '#a87a4f',
	laptop: '#a3a7ab',
	rover: '#e3b22b',
	rubber: '#2b2622',
	pencil: '#f0c419',
	scarf: '#e2711d',
	leather: '#7a4a2a',
	ball: '#f4f1ea',
	ink: '#211d18',
	steel: '#8f8a83',
	phone: '#2c2c31',
	pyBlue: '#3776ab',
	pyYellow: '#ffd43b',
}

// ─── Materials ────────────────────────────────────────────────────────────────

// Three flat tones: shadow, mid, lit. Nearest filtering keeps the bands hard.
function toonRamp() {
	const t = new DataTexture(new Uint8Array([92, 172, 255]), 3, 1, RedFormat)
	t.minFilter = t.magFilter = NearestFilter
	t.generateMipmaps = false
	t.needsUpdate = true
	return t
}

// Inverted hull: back faces pushed out along their normals, drawn in ink.
// Width is in the mesh's own units, so it scales with the figure.
function outlineMaterial(width) {
	return new ShaderMaterial({
		uniforms: {
			width: { value: width },
			color: { value: new Color(PALETTE.ink) },
			opacity: { value: 1 },
		},
		vertexShader: /* glsl */ `
			uniform float width;
			void main() {
				vec3 p = position + normal * width;
				gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
			}`,
		fragmentShader: /* glsl */ `
			uniform vec3 color;
			uniform float opacity;
			void main() { gl_FragColor = vec4(color, opacity); }`,
		side: BackSide,
		transparent: false,
	})
}

function radialTexture(inner = 'rgba(255,255,255,1)') {
	const c = document.createElement('canvas')
	c.width = c.height = 64
	const g = c.getContext('2d')
	const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32)
	grd.addColorStop(0, inner)
	grd.addColorStop(0.35, 'rgba(255,255,255,0.55)')
	grd.addColorStop(1, 'rgba(255,255,255,0)')
	g.fillStyle = grd
	g.fillRect(0, 0, 64, 64)
	const t = new CanvasTexture(c)
	t.colorSpace = SRGBColorSpace
	return t
}

// A tiny editor screen: coloured bars standing in for code.
function screenTexture(bg, palette, seed = 1) {
	const c = document.createElement('canvas')
	c.width = 128
	c.height = 84
	const g = c.getContext('2d')
	g.fillStyle = bg
	g.fillRect(0, 0, 128, 84)
	let s = seed
	const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
	for (let row = 0; row < 9; row++) {
		let x = 8 + (row % 3 === 1 ? 10 : 0) + (row % 4 === 3 ? 18 : 0)
		const y = 7 + row * 8.4
		const parts = 1 + Math.floor(rnd() * 3)
		for (let p = 0; p < parts && x < 118; p++) {
			const w = 10 + rnd() * 30
			g.fillStyle = palette[Math.floor(rnd() * palette.length)]
			g.fillRect(x, y, Math.min(w, 120 - x), 3.6)
			x += w + 5
		}
	}
	const t = new CanvasTexture(c)
	t.colorSpace = SRGBColorSpace
	return t
}

// ─── Build ────────────────────────────────────────────────────────────────────

export function buildFigure() {
	const ramp = toonRamp()
	const outline = outlineMaterial(0.02)
	const disposables = [ramp, outline]

	const mats = new Map()
	const toon = (hex) => {
		if (!mats.has(hex)) {
			const m = new MeshToonMaterial({ color: new Color(hex), gradientMap: ramp })
			mats.set(hex, m)
			disposables.push(m)
		}
		return mats.get(hex)
	}
	const basic = (hex, extra = {}) => {
		const m = new MeshBasicMaterial({ color: new Color(hex), toneMapped: false, ...extra })
		disposables.push(m)
		return m
	}

	// mesh(geometry, colour, { ink }) → toon mesh, optionally with an outline hull
	const mesh = (geo, hex, { ink = true, at, rot, scale } = {}) => {
		disposables.push(geo)
		const m = new Mesh(geo, typeof hex === 'string' ? toon(hex) : hex)
		if (ink) {
			const hull = new Mesh(geo, outline)
			hull.raycast = () => {}
			m.add(hull)
		}
		if (at) m.position.set(...at)
		if (rot) m.rotation.set(...rot)
		if (scale) (Array.isArray(scale) ? m.scale.set(...scale) : m.scale.setScalar(scale))
		return m
	}
	const group = (at) => {
		const g = new Group()
		if (at) g.position.set(...at)
		return g
	}

	const P = PALETTE
	const root = group()
	const body = group() // everything that leans/bobs; root only places and scales
	root.add(body)

	// ── Rig ───────────────────────────────────────────────────────────────────
	const hips = group([0, 0.86, 0])
	body.add(hips)
	hips.add(mesh(new SphereGeometry(0.19, 20, 14), P.pants, { scale: [1.12, 0.8, 0.85] }))

	const spine = group([0, 0, 0])
	hips.add(spine)
	const torso = mesh(new CapsuleGeometry(0.2, 0.3, 6, 18), P.tee, { at: [0, 0.27, 0], scale: [1.12, 1, 0.78] })
	spine.add(torso)

	// Head
	const neck = group([0, 0.52, 0])
	spine.add(neck)
	const head = group([0, 0.29, 0])
	neck.add(head)
	head.add(mesh(new SphereGeometry(0.3, 28, 20), P.skin))
	// Ears and fringe poke out of the helmet, so they hide when it locks on.
	const underHelmet = [
		mesh(new SphereGeometry(0.06, 10, 8), P.skin, { at: [0.29, -0.02, 0.01], scale: [0.6, 1, 0.8] }),
		mesh(new SphereGeometry(0.06, 10, 8), P.skin, { at: [-0.29, -0.02, 0.01], scale: [0.6, 1, 0.8] }),
		mesh(new SphereGeometry(0.14, 14, 10), P.hair, { at: [0.07, 0.19, 0.19], scale: [1.5, 0.55, 0.8], rot: [0.5, 0, -0.35] }),
		mesh(new SphereGeometry(0.12, 14, 10), P.hair, { at: [-0.1, 0.21, 0.16], scale: [1.4, 0.55, 0.8], rot: [0.45, 0, 0.3] }),
	]
	underHelmet.forEach((m) => head.add(m))
	// Hair cap, tilted back so the hairline sits high at the front
	head.add(
		mesh(new SphereGeometry(0.318, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), P.hair, {
			at: [0, 0.02, -0.025],
			rot: [-0.55, 0, 0],
		}),
	)

	const face = group()
	head.add(face)
	const eyes = []
	for (const x of [-0.1, 0.1]) {
		const e = mesh(new CapsuleGeometry(0.026, 0.035, 4, 8), P.eye, { ink: false, at: [x, 0.01, 0.275] })
		face.add(e)
		eyes.push(e)
		face.add(
			mesh(new CapsuleGeometry(0.012, 0.06, 3, 6), P.hair, {
				ink: false,
				at: [x, 0.1, 0.268],
				rot: [0, 0, Math.PI / 2 + (x < 0 ? -0.12 : 0.12)],
			}),
		)
	}
	face.add(
		mesh(new TorusGeometry(0.045, 0.011, 6, 14, Math.PI), P.mouth, {
			ink: false,
			at: [0.0, -0.1, 0.276],
			rot: [0.15, 0, Math.PI],
		}),
	)

	// Arms. The character's right side is at -x.
	const makeArm = (side) => {
		const sh = group([0.27 * side, 0.46, 0])
		spine.add(sh)
		sh.add(mesh(new CapsuleGeometry(0.075, 0.2, 4, 12), P.tee, { at: [0, -0.15, 0] }))
		const el = group([0, -0.32, 0])
		sh.add(el)
		el.add(mesh(new CapsuleGeometry(0.066, 0.19, 4, 12), P.skin, { at: [0, -0.14, 0] }))
		const hand = group([0, -0.31, 0])
		el.add(hand)
		hand.add(mesh(new SphereGeometry(0.083, 14, 10), P.skin, { scale: [0.9, 1.05, 0.85] }))
		return { sh, el, hand }
	}
	const armL = makeArm(1)
	const armR = makeArm(-1)

	// The bracelet: silver band with a turquoise stone, right wrist, always on.
	const bracelet = group([0, -0.26, 0])
	armR.el.add(bracelet)
	bracelet.add(mesh(new TorusGeometry(0.087, 0.017, 8, 22), P.silver, { rot: [Math.PI / 2, 0, 0] }))
	bracelet.add(mesh(new SphereGeometry(0.03, 10, 8), P.turquoise, { at: [0, 0, 0.098], scale: [1, 0.8, 0.6] }))

	// Legs
	const makeLeg = (side) => {
		const hip = group([0.1 * side, -0.02, 0])
		hips.add(hip)
		hip.add(mesh(new CapsuleGeometry(0.088, 0.25, 4, 12), P.pants, { at: [0, -0.19, 0] }))
		const knee = group([0, -0.4, 0])
		hip.add(knee)
		knee.add(mesh(new CapsuleGeometry(0.08, 0.24, 4, 12), P.pants, { at: [0, -0.17, 0] }))
		const foot = group([0, -0.38, 0])
		knee.add(foot)
		foot.add(mesh(new RoundedBoxGeometry(0.16, 0.09, 0.27, 3, 0.04), P.shoe, { at: [0, -0.02, 0.045] }))
		foot.add(mesh(new RoundedBoxGeometry(0.165, 0.03, 0.275, 2, 0.012), P.sole, { ink: false, at: [0, -0.06, 0.045] }))
		return { hip, knee, foot }
	}
	const legL = makeLeg(1)
	const legR = makeLeg(-1)

	// ── Armor ─────────────────────────────────────────────────────────────────
	// Each plate is a list of pieces; a piece remembers where it belongs and a
	// random direction to fly in from.
	const plates = []
	const piece = (parent, m) => {
		parent.add(m)
		const home = { p: m.position.clone(), r: m.rotation.clone(), s: m.scale.clone() }
		const dir = new Vector3(Math.random() - 0.5, Math.random() * 0.8 + 0.2, Math.random() - 0.3).normalize()
		m.visible = false
		return { m, home, from: dir.multiplyScalar(2.6), spin: new Vector3(Math.random() * 4 - 2, Math.random() * 4 - 2, Math.random() * 3) }
	}
	const plate = (name, pieces) => plates.push({ name, pieces, t: 0, on: false, flashed: false })

	// 1 · Boots (plus jets for flight)
	const jets = []
	const boot = (leg) => {
		const list = [
			piece(leg.knee, mesh(new CylinderGeometry(0.102, 0.096, 0.22, 16), P.red, { at: [0, -0.26, 0] })),
			piece(leg.foot, mesh(new RoundedBoxGeometry(0.19, 0.12, 0.3, 3, 0.05), P.red, { at: [0, -0.01, 0.045] })),
			piece(leg.foot, mesh(new RoundedBoxGeometry(0.195, 0.035, 0.305, 2, 0.015), P.gold, { at: [0, -0.06, 0.045] })),
		]
		const jet = group([0, -0.09, 0.02])
		leg.foot.add(jet)
		const outer = new Mesh(new ConeGeometry(0.07, 0.3, 14, 1, true), basic('#ffb347', { transparent: true, opacity: 0.85, depthWrite: false }))
		outer.rotation.x = Math.PI
		outer.position.y = -0.15
		const inner = new Mesh(new ConeGeometry(0.035, 0.18, 10, 1, true), basic('#fff6d8', { transparent: true, opacity: 0.95, depthWrite: false }))
		inner.rotation.x = Math.PI
		inner.position.y = -0.09
		disposables.push(outer.geometry, inner.geometry)
		jet.add(outer, inner)
		jet.visible = false
		jets.push(jet)
		return list
	}
	plate('Boots', [...boot(legL), ...boot(legR)])

	// 2 · Gauntlets: forearm shell, gold cuff, glove. Wrist left bare for the bracelet.
	const gauntlet = (arm) => [
		piece(arm.el, mesh(new CylinderGeometry(0.084, 0.074, 0.16, 16), P.red, { at: [0, -0.1, 0] })),
		piece(arm.el, mesh(new TorusGeometry(0.084, 0.02, 8, 18), P.gold, { at: [0, -0.02, 0], rot: [Math.PI / 2, 0, 0] })),
		piece(arm.hand, mesh(new SphereGeometry(0.094, 14, 10), P.red, { scale: [0.92, 1.05, 0.88] })),
	]
	plate('Gauntlets', [...gauntlet(armL), ...gauntlet(armR)])

	// 3 · Arm & leg plates
	const limbs = (arm, leg) => [
		piece(arm.sh, mesh(new CylinderGeometry(0.088, 0.08, 0.2, 16), P.red, { at: [0, -0.16, 0] })),
		piece(arm.sh, mesh(new SphereGeometry(0.125, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), P.gold, { at: [0, -0.01, 0] })),
		piece(leg.hip, mesh(new CylinderGeometry(0.104, 0.094, 0.26, 16), P.red, { at: [0, -0.19, 0] })),
		piece(leg.knee, mesh(new SphereGeometry(0.07, 12, 8), P.gold, { at: [0, 0, 0.065], scale: [1, 1, 0.6] })),
	]
	plate('Arm & leg plates', [...limbs(armL, legL), ...limbs(armR, legR)])

	// 4 · Chest & reactor
	const reactorGlow = new Sprite(
		new SpriteMaterial({ map: radialTexture(), color: new Color('#8fe3ff'), transparent: true, depthWrite: false, opacity: 0.8 }),
	)
	disposables.push(reactorGlow.material, reactorGlow.material.map)
	reactorGlow.scale.setScalar(0.34)
	reactorGlow.position.set(0, 0.31, 0.2)
	const reactorCore = mesh(new CircleGeometry(0.048, 20), basic('#e9fbff'), { ink: false, at: [0, 0.31, 0.181] })
	const chestPieces = [
		piece(spine, mesh(new CapsuleGeometry(0.212, 0.3, 6, 18), P.red, { at: [0, 0.285, 0], scale: [1.14, 1, 0.8] })),
		piece(spine, mesh(new RoundedBoxGeometry(0.26, 0.15, 0.08, 3, 0.03), P.gold, { at: [0, 0.12, 0.13] })),
		piece(spine, mesh(new TorusGeometry(0.06, 0.016, 8, 22), P.silver, { at: [0, 0.31, 0.178] })),
		piece(spine, reactorCore),
		piece(spine, reactorGlow),
		piece(hips, mesh(new SphereGeometry(0.2, 20, 12, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.45), P.gold, { scale: [1.12, 0.82, 0.88] })),
	]
	plate('Chest & reactor', chestPieces)

	// 5 · Helmet: red shell, gold face, one glowing visor band
	// A curved band that follows the faceplate (cylinder segment around the front)
	const visor = mesh(
		new CylinderGeometry(0.362, 0.362, 0.05, 24, 1, true, -0.78, 1.56),
		basic('#dff8ff', { transparent: true, opacity: 0, side: DoubleSide }),
		{ ink: false, at: [0, 0.035, 0] },
	)
	plate('Helmet', [
		piece(head, mesh(new SphereGeometry(0.345, 28, 20), P.red, { at: [0, 0.01, -0.005] })),
		piece(
			head,
			mesh(new SphereGeometry(0.352, 24, 16, Math.PI / 2 - 0.95, 1.9, 0.95, 1.25), P.gold, {
				at: [0, 0.01, 0],
			}),
		),
		piece(head, visor),
	])

	// ── Props ─────────────────────────────────────────────────────────────────
	const props = {}

	// MK-I: desk, laptop, and the Python that lured him in
	{
		const g = group([0, 0, 0.42])
		const top = mesh(new RoundedBoxGeometry(1.05, 0.06, 0.46, 2, 0.02), P.wood, { at: [0, 0.8, 0] })
		g.add(top)
		for (const x of [-0.45, 0.45]) g.add(mesh(new CylinderGeometry(0.03, 0.03, 0.78, 8), P.rubber, { at: [x, 0.4, 0.15] }))
		const lap = group([0.02, 0.83, -0.02])
		g.add(lap)
		lap.add(mesh(new RoundedBoxGeometry(0.44, 0.025, 0.3, 2, 0.01), P.laptop, {}))
		// Hinge on the far edge; the screen faces him, the camera sees the lid's back.
		const lid = group([0, 0.01, 0.14])
		lap.add(lid)
		lid.rotation.x = 0.28
		lid.add(mesh(new RoundedBoxGeometry(0.44, 0.29, 0.02, 2, 0.008), P.laptop, { at: [0, 0.145, 0] }))
		const screen = new Mesh(
			new PlaneGeometry(0.4, 0.25),
			basic('#ffffff', { map: screenTexture('#1c2230', [P.pyYellow, '#7fb4e6', '#e57f6f', '#9cc98a', '#d6d0c4'], 7) }),
		)
		disposables.push(screen.geometry, screen.material.map)
		screen.position.set(0, 0.145, -0.0115)
		screen.rotation.y = Math.PI
		lid.add(screen)
		// A sticker on the back of the lid
		lid.add(mesh(new CircleGeometry(0.045, 18), basic(P.pyYellow), { ink: false, at: [0.06, 0.17, 0.0115] }))
		lid.add(mesh(new CircleGeometry(0.03, 16), basic(P.pyBlue), { ink: false, at: [-0.07, 0.1, 0.0115] }))

		// Snake: a chain of beads in Python blue and yellow
		const snake = group([0.3, 0.84, -0.02])
		g.add(snake)
		const beads = []
		for (let i = 0; i < 16; i++) {
			const r = 0.056 - i * 0.002
			const b = mesh(new SphereGeometry(r, 12, 8), Math.floor(i / 2) % 2 ? P.pyYellow : P.pyBlue, {})
			snake.add(b)
			beads.push(b)
		}
		const sHead = beads[0]
		sHead.scale.set(1.25, 1, 1.4)
		for (const x of [-0.025, 0.025]) sHead.add(mesh(new SphereGeometry(0.011, 6, 4), P.ink, { ink: false, at: [x, 0.025, 0.035] }))
		const tongue = mesh(new CylinderGeometry(0.004, 0.004, 0.06, 4), '#d6453d', { ink: false, at: [0, -0.005, 0.07], rot: [Math.PI / 2, 0, 0] })
		sHead.add(tongue)
		props.mk1 = { g, beads, tongue, snake }
	}

	// MK-II: the parts bin in orbit (rover, phone, pencil, gear)
	{
		const g = group([0, 1.05, 0])
		const ring = new Group()
		ring.rotation.x = 0.32
		g.add(ring)
		const orbit = new Mesh(new RingGeometry(1.02, 1.03, 96), basic(P.ink, { transparent: true, opacity: 0.25, side: DoubleSide }))
		orbit.rotation.x = -Math.PI / 2
		disposables.push(orbit.geometry)
		ring.add(orbit)

		const items = []
		const holder = (angle, obj) => {
			const h = new Group()
			h.userData.angle = angle
			h.add(obj)
			ring.add(h)
			items.push(h)
		}

		const rover = group()
		rover.add(mesh(new RoundedBoxGeometry(0.24, 0.09, 0.17, 2, 0.025), P.rover))
		for (const [x, z] of [[-0.09, 0.09], [0.09, 0.09], [-0.09, -0.09], [0.09, -0.09]])
			rover.add(mesh(new CylinderGeometry(0.045, 0.045, 0.03, 12), P.rubber, { at: [x, -0.04, z], rot: [Math.PI / 2, 0, 0] }))
		rover.add(mesh(new CylinderGeometry(0.006, 0.006, 0.12, 4), P.rubber, { ink: false, at: [0.07, 0.1, -0.04] }))
		rover.add(mesh(new SphereGeometry(0.018, 8, 6), '#d6453d', { at: [0.07, 0.165, -0.04] }))
		holder(0, rover)

		const phone = group()
		phone.add(mesh(new RoundedBoxGeometry(0.13, 0.24, 0.022, 2, 0.012), P.phone))
		const ps = new Mesh(new PlaneGeometry(0.11, 0.2), basic('#ffffff', { map: screenTexture('#1d3b34', ['#7fe0b0', '#f4f1ea', '#ffd27a'], 3) }))
		disposables.push(ps.geometry, ps.material.map)
		ps.position.z = 0.0115
		phone.add(ps)
		holder(Math.PI / 2, phone)

		const pencil = group()
		pencil.rotation.z = 0.9
		pencil.add(mesh(new CylinderGeometry(0.028, 0.028, 0.26, 6), P.pencil))
		pencil.add(mesh(new ConeGeometry(0.028, 0.07, 6), '#e8c9a0', { at: [0, -0.165, 0], rot: [Math.PI, 0, 0] }))
		pencil.add(mesh(new CylinderGeometry(0.029, 0.029, 0.04, 6), '#e28a9a', { at: [0, 0.15, 0] }))
		holder(Math.PI, pencil)

		const gearShape = new Shape()
		const T = 8
		for (let i = 0; i < T; i++) {
			const a = (i / T) * Math.PI * 2
			const pts = [
				[0.078, a - 0.39],
				[0.108, a - 0.2],
				[0.108, a + 0.2],
				[0.078, a + 0.39],
			]
			pts.forEach(([r, ang], k) => {
				const x = Math.cos(ang) * r
				const y = Math.sin(ang) * r
				if (i === 0 && k === 0) gearShape.moveTo(x, y)
				else gearShape.lineTo(x, y)
			})
		}
		const hole = new Path()
		hole.absarc(0, 0, 0.032, 0, Math.PI * 2, true)
		gearShape.holes.push(hole)
		const gearGeo = new ExtrudeGeometry(gearShape, { depth: 0.04, bevelEnabled: false, curveSegments: 12 })
		gearGeo.center()
		const gear = mesh(gearGeo, P.steel, { ink: false })
		holder((3 * Math.PI) / 2, gear)

		props.mk2 = { g, ring, items, gear }
	}

	// MK-III: football, scout scarf and the Rajya Puraskar medal
	{
		const g = group()
		const ball = group()
		g.add(ball)
		const R = 0.11
		ball.add(mesh(new SphereGeometry(R, 20, 14), P.ball))
		const phi = (1 + Math.sqrt(5)) / 2
		const dirs = [
			[0, 1, phi], [0, -1, phi], [0, 1, -phi], [0, -1, -phi],
			[1, phi, 0], [-1, phi, 0], [1, -phi, 0], [-1, -phi, 0],
			[phi, 0, 1], [-phi, 0, 1], [phi, 0, -1], [-phi, 0, -1],
		]
		const pentGeo = new CircleGeometry(0.036, 5)
		disposables.push(pentGeo)
		const pentMat = toon(P.ink)
		for (const d of dirs) {
			const v = new Vector3(...d).normalize()
			const p = new Mesh(pentGeo, pentMat)
			p.position.copy(v.clone().multiplyScalar(R * 1.004))
			p.lookAt(v.clone().multiplyScalar(2))
			ball.add(p)
		}

		const scarf = group([0, 0.47, 0.14])
		spine.add(scarf)
		scarf.add(mesh(new ConeGeometry(0.21, 0.3, 3), P.scarf, { at: [0, -0.1, 0.04], rot: [0.22, Math.PI / 6 + Math.PI, Math.PI], scale: [1, 1, 0.4] }))
		scarf.add(mesh(new TorusGeometry(0.034, 0.014, 6, 12), P.leather, { at: [0, -0.09, 0.1] }))
		const medal = group([0.11, 0.3, 0.175])
		spine.add(medal)
		medal.add(mesh(new RoundedBoxGeometry(0.05, 0.06, 0.01, 1, 0.004), '#c8303a', { ink: false, at: [0, 0.035, 0] }))
		medal.add(mesh(new CylinderGeometry(0.035, 0.035, 0.012, 16), P.gold, { at: [0, -0.02, 0.004], rot: [Math.PI / 2, 0, 0] }))
		scarf.visible = medal.visible = false

		props.mk3 = { g, ball, scarf, medal }
	}

	// Attach prop groups to the body so they move and scale with the figure.
	for (const k of ['mk1', 'mk2', 'mk3']) {
		props[k].g.visible = false
		body.add(props[k].g)
	}

	// Ground shadow (separate from the body so it stays on the floor when he jumps)
	const shadow = new Mesh(new CircleGeometry(0.5, 32), basic(P.ink, { transparent: true, opacity: 0.16, depthWrite: false }))
	disposables.push(shadow.geometry)

	// Flash ring for when a plate locks on
	const flashes = []
	for (let i = 0; i < 3; i++) {
		const f = new Mesh(new RingGeometry(0.7, 0.8, 40), basic(P.gold, { transparent: true, opacity: 0, depthWrite: false, side: DoubleSide }))
		disposables.push(f.geometry)
		f.visible = false
		flashes.push({ m: f, t: 1 })
	}

	return {
		root,
		body,
		hips,
		spine,
		neck,
		head,
		face,
		eyes,
		armL,
		armR,
		legL,
		legR,
		bracelet,
		underHelmet,
		plates,
		jets,
		visor,
		reactorGlow,
		props,
		shadow,
		flashes,
		outline,
		disposables,
	}
}
