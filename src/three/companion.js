// The companion: one transparent full-screen canvas with the builder in it.
//
// The page marks places for him with [data-stage="hero|mk1|mk2|mk3|work|contact"].
// Each frame he stands on the stage that is most in view, travels to the next
// one when that changes (a hop before he has boots, a flight after), and docks
// in a corner between stages. Cards marked [data-plate="n"] in the Work section
// bolt armor plates on as they scroll past, and take them off again on the way
// back up. Everything is driven by scroll position, so it always matches the
// page.
import { WebGLRenderer, Scene, OrthographicCamera, DirectionalLight, AmbientLight, Vector3, MathUtils } from 'three'
import { buildFigure, PALETTE } from './figure.js'

const { clamp, lerp } = MathUtils
const smooth = (t) => t * t * (3 - 2 * t)
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOutBack = (t) => {
	const c1 = 1.5
	return 1 + (c1 + 1) * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

const FIGURE_HEIGHT = 2.05

// ─── Poses ────────────────────────────────────────────────────────────────────
// A pose writes joint angles (radians) into P. Signs: shX < 0 swings an arm
// forward; right arm shZ < 0 / left arm shZ > 0 raises it sideways; elX < 0
// bends the elbow forward; hipX < 0 lifts a leg forward; kneeX > 0 bends it.
const KEYS = [
	'y', 'yaw', 'lean', 'pitch', 'spineX', 'spineY', 'spineZ', 'headX', 'headY', 'headZ',
	'lShX', 'lShY', 'lShZ', 'lElX', 'lElZ', 'rShX', 'rShY', 'rShZ', 'rElX', 'rElZ',
	'lHipX', 'lHipZ', 'lKneeX', 'rHipX', 'rHipZ', 'rKneeX',
]
const blank = () => Object.fromEntries(KEYS.map((k) => [k, 0]))

function relaxed(P, t) {
	const b = Math.sin(t * 2.1)
	P.spineX = 0.02 + b * 0.012
	P.headX = -b * 0.01
	P.lShZ = 0.12 + b * 0.015
	P.rShZ = -0.12 - b * 0.015
	P.lElX = P.rElX = -0.18
	P.lShX = P.rShX = 0.02
	return P
}

const POSES = {
	hero(P, t) {
		relaxed(P, t)
		P.yaw = -0.3
		const sway = Math.sin(t * 0.8)
		P.lean = sway * 0.025
		P.lHipZ = 0.03 + sway * 0.02
		P.rHipZ = -0.03 + sway * 0.02
		P.lShX = -0.05 + sway * 0.04
		P.rShX = 0.05 - sway * 0.04
	},
	// At the desk, typing; the snake has his attention
	mk1(P, t) {
		relaxed(P, t)
		P.yaw = 0.05
		P.spineX = 0.16
		P.headX = 0.2
		P.lShX = P.rShX = -0.8
		P.lShZ = 0.2
		P.rShZ = -0.2
		P.lElX = -0.95 + Math.sin(t * 15) * 0.07
		P.rElX = -0.95 + Math.sin(t * 15 + 1.9) * 0.07
		P.lElZ = -0.25
		P.rElZ = 0.25
	},
	// Conducting the orbiting parts
	mk2(P, t) {
		relaxed(P, t)
		P.yaw = 0.25
		P.rShX = -2.0 + Math.sin(t * 1.3) * 0.15
		P.rShZ = -0.35
		P.rElX = -0.3
		P.lShZ = 0.38
		P.lElX = -0.5
		P.headX = -0.18
	},
	// Keepy-uppy, arms out for balance
	mk3(P, t, c) {
		relaxed(P, t)
		P.yaw = 0.35
		const k = c.kick
		P.rHipX = -0.12 - 0.62 * k
		P.rKneeX = 0.5 - 0.42 * k
		P.lKneeX = 0.12
		P.lShZ = 0.55 + Math.sin(t * 3.2) * 0.08
		P.rShZ = -0.5 + Math.sin(t * 3.2) * 0.08
		P.lElX = P.rElX = -0.35
		P.headX = 0.32
		P.spineX = 0.08
	},
	// Suit-up stance: feet apart, arms out, chin up
	work(P, t) {
		relaxed(P, t)
		P.yaw = -0.2
		P.lHipZ = 0.11
		P.rHipZ = -0.11
		P.lShZ = 0.62
		P.rShZ = -0.62
		P.lElX = P.rElX = -0.22
		P.headX = -0.08
	},
	// Contact: hovering if he has boots, ready to wave
	contact(P, t, c) {
		relaxed(P, t)
		P.yaw = -0.32
		if (c.armor > 0) {
			P.y = 0.14 + Math.sin(t * 2.2) * 0.035
			P.lKneeX = 0.22
			P.rKneeX = 0.32
			P.lHipX = -0.08
			P.lShZ = 0.28
			P.rShZ = -0.28
		}
	},
	dock(P, t) {
		relaxed(P, t)
		P.yaw = 0.5
		P.lean = Math.sin(t * 0.7) * 0.02
	},
}

// Overlays blend on top of the current pose by a weight w (0..1).
function overlayWave(P, w, t) {
	if (w <= 0) return
	P.rShZ = lerp(P.rShZ, -2.55, w)
	P.rShX = lerp(P.rShX, -0.25, w)
	P.rElX = lerp(P.rElX, -0.15, w)
	P.rElZ = lerp(P.rElZ, -0.35 + Math.sin(t * 10) * 0.5, w)
	P.headZ += 0.08 * w
}

function overlayJump(P, w) {
	P.lHipX = lerp(P.lHipX, -1.05, w)
	P.rHipX = lerp(P.rHipX, -0.7, w)
	P.lKneeX = lerp(P.lKneeX, 1.5, w)
	P.rKneeX = lerp(P.rKneeX, 1.15, w)
	P.lShZ = lerp(P.lShZ, 2.3, w)
	P.rShZ = lerp(P.rShZ, -2.3, w)
	P.lElX = lerp(P.lElX, -0.3, w)
	P.rElX = lerp(P.rElX, -0.3, w)
}

function overlayFly(P, w, dir) {
	P.lHipX = lerp(P.lHipX, 0.12, w)
	P.rHipX = lerp(P.rHipX, 0.22, w)
	P.lHipZ = lerp(P.lHipZ, 0.04, w)
	P.rHipZ = lerp(P.rHipZ, -0.04, w)
	P.lKneeX = lerp(P.lKneeX, 0.12, w)
	P.rKneeX = lerp(P.rKneeX, 0.25, w)
	P.lShX = lerp(P.lShX, 0.35, w)
	P.rShX = lerp(P.rShX, 0.35, w)
	P.lShZ = lerp(P.lShZ, 0.24, w)
	P.rShZ = lerp(P.rShZ, -0.24, w)
	P.lElX = lerp(P.lElX, -0.05, w)
	P.rElX = lerp(P.rElX, -0.05, w)
	P.headX = lerp(P.headX, -0.25, w)
	P.lean = lerp(P.lean, -dir * 0.32, w)
	P.pitch = lerp(P.pitch, 0.22, w)
}

// ─── Mount ────────────────────────────────────────────────────────────────────

export function mountCompanion(canvas, { onReady, onLost } = {}) {
	let renderer
	try {
		renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
	} catch {
		return null
	}
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
	renderer.setClearColor(0x000000, 0)

	const scene = new Scene()
	const camera = new OrthographicCamera(-1, 1, 1, -1, -4000, 4000)
	camera.position.z = 2000

	const sun = new DirectionalLight(0xffffff, 2.1)
	sun.position.set(-1.1, 2, 2.4)
	scene.add(sun, new AmbientLight(0xfff4e6, 1.25))

	const fig = buildFigure()
	scene.add(fig.root, fig.shadow)
	fig.flashes.forEach((f) => scene.add(f.m))
	fig.root.rotation.x = 0.1 // a touch of top-down, so he reads as 3D

	const html = document.documentElement
	const applyTheme = () => {
		const dark = html.classList.contains('dark')
		// Dark mode: chalk lines on a dark board. Light mode: ink on paper.
		fig.outline.uniforms.color.value.set(dark ? '#ece3d2' : PALETTE.ink)
		fig.shadow.material.color.set(dark ? '#000000' : PALETTE.ink)
		fig.shadow.material.opacity = dark ? 0.45 : 0.16
		fig.props.mk2.ring.children[0].material.color.set(dark ? '#ece3d2' : PALETTE.ink)
	}
	applyTheme()
	const themeObserver = new MutationObserver(applyTheme)
	themeObserver.observe(html, { attributes: true, attributeFilter: ['class'] })

	// ── DOM hooks ──────────────────────────────────────────────────────────────
	let stages = []
	let plateEls = []
	let dockEls = []
	const refresh = () => {
		stages = [...document.querySelectorAll('[data-stage]')]
		plateEls = [...document.querySelectorAll('[data-plate]')]
		dockEls = [...document.querySelectorAll('[data-dock]')]
	}
	refresh()
	const refreshTimer = setInterval(refresh, 1000) // CMS sections mount late

	const pointer = { x: 0, y: 0, last: -10 }
	let lastActivity = 0
	const clock = () => performance.now() / 1000
	const onPointer = (e) => {
		pointer.x = e.clientX
		pointer.y = e.clientY
		pointer.last = clock()
		lastActivity = pointer.last
	}
	const onScroll = () => {
		lastActivity = clock()
	}
	let waveUntil = 0
	let waveCooldown = 0
	let hopStart = -10
	const onOver = (e) => {
		if (!e.target.closest?.('[data-stage]')) return
		const now = clock()
		if (now > waveCooldown) {
			waveUntil = now + 1.6
			waveCooldown = now + 3.5
		}
	}
	const onClick = (e) => {
		if (!e.target.closest?.('[data-stage]')) return
		hopStart = clock()
	}
	window.addEventListener('pointermove', onPointer, { passive: true })
	window.addEventListener('scroll', onScroll, { passive: true })
	document.addEventListener('pointerover', onOver)
	document.addEventListener('click', onClick)

	// ── State ──────────────────────────────────────────────────────────────────
	const S = { x: null, feet: 0, ground: 0, height: 0, key: null, el: null, travel: null }
	let poseName = 'hero'
	let prevPose = 'hero'
	let poseBlend = 1
	const propVis = { mk1: 0, mk2: 0, mk3: 0 }
	const look = { yaw: 0, pitch: 0 }
	let waveW = 0
	let nextBlink = 1.5
	let blinkEnd = 0
	let armor = 0
	let nextIdleWave = 0
	const v3 = new Vector3()

	let w = 0
	let h = 0
	const resize = () => {
		const cw = canvas.clientWidth
		const ch = canvas.clientHeight
		if (cw === w && ch === h) return
		w = cw
		h = ch
		renderer.setSize(w, h, false)
		camera.left = -w / 2
		camera.right = w / 2
		camera.top = h / 2
		camera.bottom = -h / 2
		camera.updateProjectionMatrix()
	}

	// Which stage is he on? The one most in view, with a little stickiness.
	function pickTarget() {
		let best = null
		let bestScore = -Infinity
		for (const el of stages) {
			const r = el.getBoundingClientRect()
			if (r.height < 40 || r.width < 40) continue
			const vis = (Math.min(r.bottom, h) - Math.max(r.top, 0)) / r.height
			const current = el === S.el
			if (vis < (current ? 0.3 : 0.55)) continue
			const center = (r.top + r.bottom) / 2
			const score = vis - (Math.abs(center - h / 2) / h) * 0.6 + (current ? 0.2 : 0)
			if (score > bestScore) {
				bestScore = score
				best = { el, r }
			}
		}
		if (best) {
			const { el, r } = best
			return {
				key: el.dataset.stage,
				el,
				pose: el.dataset.stage,
				x: r.left + r.width / 2,
				feet: r.bottom - r.height * 0.075,
				height: r.height * 0.8,
			}
		}
		// Dock: wide screens keep him in the left margin; narrow screens only
		// bring him back for sections marked [data-dock] (the suit-up).
		const margin = (w - 1152) / 2
		let show = margin >= 96
		if (!show && w < 1024) {
			for (const d of dockEls) {
				const r = d.getBoundingClientRect()
				if (r.top < h * 0.6 && r.bottom > h * 0.4) show = true
			}
		}
		const dh = w >= 1024 ? 140 : 78
		const x = w >= 1024 ? Math.max(60, margin / 2) : 30
		return { key: show ? 'dock' : 'away', el: null, pose: 'dock', x, feet: show ? h - 18 : h + dh * 1.6, height: dh }
	}

	function armorTarget() {
		let n = 0
		for (const el of plateEls) {
			const r = el.getBoundingClientRect()
			if (r.height > 0 && r.top < h * 0.62) n = Math.max(n, Number(el.dataset.plate) || 0)
		}
		return Math.min(n, fig.plates.length)
	}

	function flash(obj, scale) {
		const f = fig.flashes.find((x) => x.t >= 1)
		if (!f) return
		obj.getWorldPosition(v3)
		f.m.position.set(v3.x, v3.y, 1500)
		f.t = 0
		f.s = scale
		f.m.visible = true
	}

	// ── Frame ──────────────────────────────────────────────────────────────────
	let raf = 0
	let last = clock()
	let readySent = false
	let frame = 0

	const tick = () => {
		raf = requestAnimationFrame(tick)
		const now = clock()
		const dt = Math.min(0.05, now - last)
		frame++

		// Quiet page: half frame rate.
		const idle = now - lastActivity > 5 && !S.travel && waveW < 0.01
		if (idle && frame % 2) return
		last = now

		resize()
		if (!w || !h) return
		const t = now

		const target = pickTarget()

		// Travel when the stage changes; otherwise stick to the stage as it scrolls.
		if (S.x === null) {
			Object.assign(S, { x: target.x, feet: target.feet, ground: target.feet, height: target.height, key: target.key, el: target.el })
			poseName = prevPose = target.pose
			if (target.key === 'hero') {
				waveUntil = now + 2.2
				waveCooldown = now + 3
			}
		} else if (target.key !== S.key) {
			const dist = Math.hypot(target.x - S.x, target.feet - S.feet)
			S.travel = {
				fromX: S.x,
				fromFeet: S.feet,
				fromH: S.height,
				start: now,
				dur: clamp(0.5 + dist / 2000, 0.6, 1.15),
				fly: armor >= 1,
				dir: Math.sign(target.x - S.x) || 1,
				p: 0,
			}
			S.key = target.key
			S.el = target.el
		}

		if (S.travel) {
			const tr = S.travel
			const p = clamp((now - tr.start) / tr.dur, 0, 1)
			const e = easeInOut(p)
			const dx = target.x - tr.fromX
			const dy = target.feet - tr.fromFeet
			const dist = Math.hypot(dx, dy)
			const arc = tr.fly ? Math.sin(Math.PI * p) * Math.min(140, dist * 0.22) : Math.sin(Math.PI * p) * clamp(dist * 0.3, 80, 260)
			S.x = tr.fromX + dx * e + (tr.fly ? Math.sin(Math.PI * 2 * p) * 24 * tr.dir : 0)
			S.ground = tr.fromFeet + dy * e
			S.feet = S.ground - arc
			S.height = lerp(tr.fromH, target.height, e)
			tr.p = p
			if (p >= 1) S.travel = null
		} else {
			S.x = target.x
			S.feet = S.ground = target.feet
			S.height = lerp(S.height, target.height, 1 - Math.exp(-dt * 10))
		}

		// Off-screen and settled: nothing to draw.
		if (S.key === 'away' && !S.travel) {
			if (fig.root.visible) {
				fig.root.visible = fig.shadow.visible = false
				renderer.render(scene, camera)
			}
			return
		}
		fig.root.visible = fig.shadow.visible = true

		// ── Armor ──
		armor = armorTarget()
		fig.plates.forEach((pl, i) => {
			const on = i < armor
			const before = pl.t
			pl.t = clamp(pl.t + (on ? dt / 0.7 : -dt / 0.4), 0, 1)
			if (pl.t === before && (pl.t === 0 || pl.t === 1)) {
				pl.pieces.forEach((pc) => (pc.m.visible = pl.t > 0))
				if (pl.t === 1 && pl.settled) return
			}
			const e = on ? easeOutBack(pl.t) : smooth(pl.t)
			const k = 1 - e
			for (const pc of pl.pieces) {
				pc.m.visible = pl.t > 0.001
				if (!pc.m.visible) continue
				pc.m.position.copy(pc.home.p).addScaledVector(pc.from, k)
				pc.m.rotation.set(pc.home.r.x + pc.spin.x * k, pc.home.r.y + pc.spin.y * k, pc.home.r.z + pc.spin.z * k)
				pc.m.scale.copy(pc.home.s).multiplyScalar(lerp(0.55, 1, Math.min(1, pl.t * 1.6)))
			}
			pl.settled = pl.t === 1
			if (on && before < 1 && pl.t >= 1) flash(pl.pieces[0].m, S.height / FIGURE_HEIGHT)
		})
		const helmet = fig.plates[4]?.t ?? 0
		fig.underHelmet.forEach((m) => (m.visible = helmet < 0.55))
		fig.face.visible = helmet < 0.7
		fig.visor.material.opacity = helmet > 0.92 ? clamp((helmet - 0.92) * 12, 0, 1) * (0.85 + Math.sin(t * 3) * 0.15) : 0
		fig.reactorGlow.material.opacity = 0.65 + Math.sin(t * 2.4) * 0.2

		// ── Pose ──
		if (target.pose !== poseName && !S.travel) {
			prevPose = poseName
			poseName = target.pose
			poseBlend = 0
		} else if (target.pose !== poseName && S.travel && S.travel.p > 0.5) {
			prevPose = poseName
			poseName = target.pose
			poseBlend = 0
		}
		poseBlend = Math.min(1, poseBlend + dt / 0.45)

		// mk3 ball rhythm (the kick lands when the ball is low)
		const bounce = Math.abs(Math.sin(t * 3.1))
		const ctx = { armor, kick: clamp(1 - bounce * 3.2, 0, 1) }

		const A = blank()
		POSES[prevPose](A, t, ctx)
		const B = blank()
		POSES[poseName](B, t, ctx)
		const P = blank()
		const pb = smooth(poseBlend)
		for (const k of KEYS) P[k] = lerp(A[k], B[k], pb)

		// Waves: on hover, on arrival at the hero, and now and then at contact.
		if (!S.travel && (poseName === 'contact' || poseName === 'hero') && now > nextIdleWave) {
			if (nextIdleWave) {
				waveUntil = now + 1.8
				waveCooldown = now + 3
			}
			nextIdleWave = now + (poseName === 'contact' ? 7 : 11)
		}
		waveW = lerp(waveW, now < waveUntil && !S.travel ? 1 : 0, 1 - Math.exp(-dt * 7))
		overlayWave(P, waveW, t)

		// Travel overlay
		let travelW = 0
		if (S.travel) {
			travelW = clamp(Math.sin(Math.PI * S.travel.p) * 1.8, 0, 1)
			if (S.travel.fly) overlayFly(P, travelW, S.travel.dir)
			else overlayJump(P, travelW)
			P.yaw = lerp(P.yaw, S.travel.dir * 0.9, travelW)
		}

		// Hop and spin when a stage is clicked
		const hp = (now - hopStart) / 0.75
		if (hp >= 0 && hp < 1) {
			P.y += Math.sin(Math.PI * hp) * 0.32
			P.yaw += smooth(hp) * Math.PI * 2
			overlayJump(P, Math.sin(Math.PI * hp) * 0.7)
		}

		// Look at the cursor (or look around if it has been still)
		const headSX = S.x
		const headSY = S.feet - S.height * 0.82
		let wantYaw
		let wantPitch
		if (now - pointer.last < 4) {
			wantYaw = clamp(Math.atan2(pointer.x - headSX, 520), -1.0, 1.0)
			wantPitch = clamp(Math.atan2(pointer.y - headSY, 700), -0.45, 0.4)
		} else {
			wantYaw = Math.sin(t * 0.35) * 0.35 + P.yaw
			wantPitch = Math.sin(t * 0.5) * 0.05
		}
		look.yaw = lerp(look.yaw, wantYaw, 1 - Math.exp(-dt * 6))
		look.pitch = lerp(look.pitch, wantPitch, 1 - Math.exp(-dt * 6))
		const lookW = ({ hero: 1, dock: 1, work: 0.75, contact: 0.85, mk1: 0.3, mk2: 0.45, mk3: 0.15 }[poseName] ?? 1) * (1 - travelW)
		const rel = clamp(look.yaw - P.yaw, -0.95, 0.95)
		P.headY += rel * 0.8 * lookW
		P.spineY += rel * 0.18 * lookW
		P.headX += look.pitch * lookW

		// Blink
		if (t > nextBlink) {
			blinkEnd = t + 0.12
			nextBlink = t + 2.4 + Math.random() * 3.2
		}
		const eyeY = t < blinkEnd ? 0.12 : 1
		fig.eyes.forEach((e) => (e.scale.y = eyeY))

		// ── Apply to the rig ──
		fig.body.position.y = P.y
		fig.body.rotation.set(P.pitch, P.yaw, P.lean)
		fig.spine.rotation.set(P.spineX, P.spineY, P.spineZ)
		fig.neck.rotation.set(P.headX, P.headY, P.headZ)
		fig.armL.sh.rotation.set(P.lShX, P.lShY, P.lShZ)
		fig.armL.el.rotation.set(P.lElX, 0, P.lElZ)
		fig.armR.sh.rotation.set(P.rShX, P.rShY, P.rShZ)
		fig.armR.el.rotation.set(P.rElX, 0, P.rElZ)
		fig.legL.hip.rotation.set(P.lHipX, 0, P.lHipZ)
		fig.legL.knee.rotation.x = P.lKneeX
		fig.legL.foot.rotation.x = -(P.lHipX + P.lKneeX) * 0.55
		fig.legR.hip.rotation.set(P.rHipX, 0, P.rHipZ)
		fig.legR.knee.rotation.x = P.rKneeX
		fig.legR.foot.rotation.x = -(P.rHipX + P.rKneeX) * 0.55

		// ── Props ──
		for (const key of Object.keys(propVis)) {
			const want = poseName === key && !(S.travel && S.travel.p < 0.6) ? 1 : 0
			propVis[key] = clamp(propVis[key] + (want ? dt / 0.4 : -dt / 0.25), 0, 1)
			const g = fig.props[key].g
			g.visible = propVis[key] > 0.01
			g.scale.setScalar(want ? easeOutBack(propVis[key]) : smooth(propVis[key]))
		}

		if (fig.props.mk1.g.visible) {
			const { beads, tongue } = fig.props.mk1
			const lunge = Math.pow(Math.max(0, Math.sin(t * 1.7)), 10) * 0.12
			for (let i = 0; i < beads.length; i++) {
				const s = i / (beads.length - 1)
				const b = beads[i]
				// Rises beside the laptop, sways, and leans in toward him now and then
				b.position.set(
					-0.18 * (1 - s) + Math.sin(t * 2.4 - s * 5.5) * 0.07 * (1 - s * 0.5),
					0.5 * Math.pow(1 - s, 1.1),
					0.02 * (1 - s) - lunge * Math.pow(1 - s, 2),
				)
			}
			beads[0].rotation.set(0.45, Math.PI + Math.sin(t * 0.9) * 1.1, 0)
			tongue.scale.y = Math.sin(t * 7) > 0.55 ? 1 : 0.05
		}
		if (fig.props.mk2.g.visible) {
			const { ring, items, gear } = fig.props.mk2
			ring.rotation.y += dt * 0.55
			for (const it of items) {
				const a = it.userData.angle
				it.position.set(Math.cos(a) * 1.02, Math.sin(t * 1.6 + a) * 0.04, Math.sin(a) * 1.02)
				it.rotation.y += dt * 1.1
			}
			gear.rotation.z += dt * 1.8
		}
		const mk3 = fig.props.mk3
		mk3.scarf.visible = mk3.medal.visible = propVis.mk3 > 0.5
		if (mk3.g.visible) {
			mk3.ball.position.set(-0.13, 0.17 + 0.78 * bounce, 0.3)
			mk3.ball.rotation.x += dt * 7
		}

		// Jets: in flight, or hovering at contact
		const jetsOn = (S.travel?.fly && travelW > 0.15) || (poseName === 'contact' && armor > 0 && !S.travel)
		fig.jets.forEach((j, i) => {
			j.visible = jetsOn && fig.plates[0].t > 0.95
			if (j.visible) j.scale.set(1, 0.75 + Math.sin(t * 40 + i * 2) * 0.18 + (S.travel ? 0.5 : 0), 1)
		})

		// ── Place in screen space ──
		const scale = S.height / FIGURE_HEIGHT
		fig.root.position.set(S.x - w / 2, h / 2 - S.feet, 0)
		fig.root.scale.setScalar(scale)

		const lift = clamp((S.ground - S.feet) / (S.height || 1), 0, 1.5) + P.y * 0.5
		const sh = clamp(1 - lift * 0.6, 0.35, 1)
		fig.shadow.position.set(S.x - w / 2, h / 2 - S.ground, -scale * 0.6)
		fig.shadow.scale.set(scale * 0.85 * sh, scale * 0.17 * sh, 1)

		// Plate flashes
		for (const f of fig.flashes) {
			if (f.t >= 1) continue
			f.t = Math.min(1, f.t + dt / 0.45)
			const s = (0.15 + smooth(f.t) * 0.55) * (f.s || 100)
			f.m.scale.set(s, s, 1)
			f.m.material.opacity = 1 - f.t
			f.m.visible = f.t < 1
		}

		renderer.render(scene, camera)

		if (!readySent) {
			readySent = true
			onReady?.()
		}
	}
	raf = requestAnimationFrame(tick)

	const onLostCtx = (e) => {
		e.preventDefault()
		cancelAnimationFrame(raf)
		onLost?.()
	}
	canvas.addEventListener('webglcontextlost', onLostCtx)

	return function dispose() {
		cancelAnimationFrame(raf)
		clearInterval(refreshTimer)
		themeObserver.disconnect()
		window.removeEventListener('pointermove', onPointer)
		window.removeEventListener('scroll', onScroll)
		document.removeEventListener('pointerover', onOver)
		document.removeEventListener('click', onClick)
		canvas.removeEventListener('webglcontextlost', onLostCtx)
		fig.disposables.forEach((d) => d.dispose?.())
		renderer.dispose()
	}
}
