// Guard dog: a head made of fur strands. WebGPU compute shader runs the fur, a 2D canvas
// draws the face. Falls back to a smaller CPU simulation on a 2D canvas.
(function () {
	const stage = document.getElementById('dog-stage');
	if (!stage) return;
	const furCanvas = document.getElementById('dog-fur');
	const faceCanvas = document.getElementById('dog-face');
	const moodEl = document.getElementById('dog-mood');
	const engineEl = document.getElementById('dog-engine');
	const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const params = new URLSearchParams(location.search);

	// ---------- shape (dog space: x right, y down, head roughly in [-1,1]) ----------
	const EYES = [
		[-0.21, -0.17],
		[0.21, -0.17]
	];
	const NOSE = [0, 0.2];
	function inEllipse(x, y, cx, cy, rx, ry) {
		const dx = (x - cx) / rx,
			dy = (y - cy) / ry;
		return dx * dx + dy * dy;
	}
	function inTri(px, py, a, b, c) {
		const s = (a[0] - c[0]) * (py - c[1]) - (a[1] - c[1]) * (px - c[0]);
		const t = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
		if (s < 0 !== t < 0 && s !== 0 && t !== 0) return false;
		const d = (c[0] - b[0]) * (py - b[1]) - (c[1] - b[1]) * (px - b[0]);
		return d === 0 || d < 0 === s + t <= 0;
	}
	const EAR_L = [
		[-0.5, -0.22],
		[-0.14, -0.5],
		[-0.47, -1.02]
	];
	const EAR_R = EAR_L.map((p) => [-p[0], p[1]]);
	function heart(x, y) {
		// classic implicit heart, centred on the chest
		const hx = (x - 0) / 0.2,
			hy = -(y - 0.86) / 0.2;
		const a = hx * hx + hy * hy - 1;
		return a * a * a - hx * hx * hy * hy * hy < 0;
	}
	// returns part id: 0 none, 1 ear, 2 chest, 3 skull, 4 muzzle
	function part(x, y) {
		if (inEllipse(x, y, 0, 0.2, 0.29, 0.27) < 1) return 4;
		if (inEllipse(x, y, 0, -0.12, 0.5, 0.47) < 1) return 3;
		if (y < 1.28 && inEllipse(x, y, 0, 0.95, 0.72, 0.62) < 1) return 2;
		if (inTri(x, y, EAR_L[0], EAR_L[1], EAR_L[2]) || inTri(x, y, EAR_R[0], EAR_R[1], EAR_R[2]))
			return 1;
		return 0;
	}
	function rnd(seed) {
		let s = seed >>> 0;
		return function () {
			s = (s + 0x6d2b79f5) >>> 0;
			let t = s;
			t = Math.imul(t ^ (t >>> 15), t | 1);
			t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}
	const FLOATS = 12;
	function buildStrands(n) {
		const r = rnd(7);
		const list = [];
		let guard = 0;
		while (list.length < n && guard++ < n * 40) {
			const x = r() * 2 - 1,
				y = r() * 2.4 - 1.08;
			const p = part(x, y);
			if (!p) continue;
			// keep the eyes and nose clear
			if (Math.hypot(x - EYES[0][0], y - EYES[0][1]) < 0.062) continue;
			if (Math.hypot(x - EYES[1][0], y - EYES[1][1]) < 0.062) continue;
			if (inEllipse(x, y, NOSE[0], NOSE[1], 0.085, 0.06) < 1) continue;
			let fx, fy, ox, oy, len, col;
			const shade = 0.78 + r() * 0.44;
			if (p === 1) {
				const sx = Math.sign(x);
				fx = sx * 0.12;
				fy = -1;
				ox = sx * 0.8;
				oy = -0.6;
				len = 0.05 + r() * 0.03;
				const inner = Math.abs(Math.abs(x) - 0.38) < 0.07 && y > -0.75;
				col = inner ? [0.55, 0.3, 0.2] : [0.13, 0.1, 0.09];
			} else if (p === 2) {
				fx = x * 0.35;
				fy = 1;
				ox = x;
				oy = 0.5;
				len = 0.09 + r() * 0.06;
				const bib = inEllipse(x, y, 0, 0.95, 0.34, 0.5) < 1;
				col = bib ? [0.86, 0.74, 0.56] : [0.2, 0.15, 0.12];
			} else if (p === 3) {
				fx = x * 1.1;
				fy = y + 0.12 + 0.55;
				ox = x;
				oy = y + 0.12 - 0.25;
				len = 0.05 + r() * 0.035;
				const blaze = Math.abs(x) < 0.07 + (y + 0.6) * 0.05;
				const mask = inEllipse(x, y, 0, -0.12, 0.5, 0.47) > 0.62 || y < -0.36;
				col = blaze && y < -0.05 ? [0.8, 0.6, 0.38] : mask ? [0.2, 0.14, 0.1] : [0.74, 0.47, 0.2];
			} else {
				fx = x * 0.8;
				fy = 1;
				ox = x * 1.4;
				oy = y - 0.12;
				len = 0.03 + r() * 0.02;
				col = y > 0.3 ? [0.85, 0.72, 0.54] : [0.66, 0.42, 0.2];
			}
			let m = Math.hypot(fx, fy) || 1;
			fx /= m;
			fy /= m;
			m = Math.hypot(ox, oy) || 1;
			ox /= m;
			oy /= m;
			list.push({
				p,
				x,
				y,
				fx,
				fy,
				ox,
				oy,
				len,
				seed: r(),
				col: col.map((c) => c * shade),
				heart: p === 2 && heart(x, y) ? 1 : 0
			});
		}
		// paint order: ears, chest, skull, muzzle; within a part, bottom rows first so the fur
		// above lies over the fur below
		list.sort((a, b) => a.p - b.p || b.y - a.y);
		const data = new Float32Array(list.length * FLOATS);
		list.forEach((s, i) => {
			data.set([s.x, s.y, s.fx, s.fy, s.ox, s.oy, s.len, s.seed, s.col[0], s.col[1], s.col[2], s.heart], i * FLOATS);
		});
		return data;
	}

	// ---------- mood ----------
	const mood = {
		ptr: [0, 0],
		pvel: [0, 0],
		active: 0,
		inside: false,
		hackle: 0,
		trust: 0,
		startle: 0,
		look: [0, 0],
		blink: 0,
		t: 0
	};
	let lastPtr = null;
	function toDog(ev) {
		const rect = furCanvas.getBoundingClientRect();
		const nx = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
		const ny = ((ev.clientY - rect.top) / rect.height) * 2 - 1;
		return [(nx - view.off[0]) / view.scl[0], (ny - view.off[1]) / view.scl[1]];
	}
	const view = { scl: [1, 1], off: [0, 0] };
	stage.addEventListener('pointermove', (ev) => {
		const p = toDog(ev);
		const now = performance.now();
		if (lastPtr) {
			const dt = Math.max(1, now - lastPtr.t) / 1000;
			const vx = (p[0] - lastPtr.p[0]) / dt,
				vy = (p[1] - lastPtr.p[1]) / dt;
			mood.pvel[0] += (vx - mood.pvel[0]) * 0.5;
			mood.pvel[1] += (vy - mood.pvel[1]) * 0.5;
			const speed = Math.hypot(vx, vy);
			if (speed > 9 && mood.trust < 0.6) mood.startle = 1;
		}
		lastPtr = { p, t: now };
		mood.ptr = p;
		mood.inside = true;
	});
	const leave = () => {
		mood.inside = false;
		lastPtr = null;
	};
	stage.addEventListener('pointerleave', leave);
	stage.addEventListener('pointercancel', leave);
	stage.addEventListener('pointerup', (ev) => {
		if (ev.pointerType !== 'mouse') leave();
	});

	let lastMood = '';
	function stepMood(dt) {
		mood.t += dt;
		const near = mood.inside && Math.hypot(mood.ptr[0], mood.ptr[1] - 0.1) < 1.5;
		mood.active += ((near ? 1 : 0) - mood.active) * Math.min(1, dt * 10);
		mood.pvel[0] *= Math.exp(-dt * 9);
		mood.pvel[1] *= Math.exp(-dt * 9);
		mood.startle *= Math.exp(-dt * 2.5);
		if (near) {
			const calmHand = mood.startle < 0.3 ? 1 : 0;
			mood.trust = Math.min(1, mood.trust + dt * 0.36 * calmHand);
			if (mood.startle > 0.6) mood.trust = Math.max(0, mood.trust - dt * 1.2);
		} else {
			mood.trust = Math.max(0, mood.trust - dt * 0.07);
		}
		const ease = mood.trust * mood.trust * (3 - 2 * mood.trust);
		const target = near ? Math.max(1 - ease * 1.25, mood.startle * (1 - ease)) : 0;
		mood.hackle += (Math.max(0, target) - mood.hackle) * Math.min(1, dt * (target > mood.hackle ? 14 : 3));
		const lx = near ? Math.max(-1, Math.min(1, mood.ptr[0] * 1.2)) : 0;
		const ly = near ? Math.max(-1, Math.min(1, (mood.ptr[1] + 0.17) * 1.2)) : 0;
		mood.look[0] += (lx - mood.look[0]) * Math.min(1, dt * 8);
		mood.look[1] += (ly - mood.look[1]) * Math.min(1, dt * 8);
		mood.blink = Math.max(0, mood.blink - dt * 7);
		if (Math.random() < dt * 0.25) mood.blink = 1;
		const label = mood.hackle > 0.45 ? 'Guarded. Hold still.' : near && mood.trust < 0.85 ? 'Sniffing you out.' : mood.trust >= 0.85 ? 'Good dog. Mostly heart.' : 'Resting. Come closer.';
		if (label !== lastMood && moodEl) {
			moodEl.textContent = label;
			lastMood = label;
		}
	}

	// ---------- face (2D overlay) ----------
	const fctx = faceCanvas.getContext('2d');
	function drawFace() {
		const w = faceCanvas.width,
			h = faceCanvas.height;
		fctx.setTransform(1, 0, 0, 1, 0, 0);
		fctx.clearRect(0, 0, w, h);
		// dog space -> pixels
		const sx = (view.scl[0] * w) / 2,
			sy = (view.scl[1] * h) / 2;
		fctx.setTransform(sx, 0, 0, sy, w / 2 + (view.off[0] * w) / 2, h / 2 + (view.off[1] * h) / 2);
		const g = mood.hackle,
			tr = mood.trust;
		for (let i = 0; i < 2; i++) {
			const [ex, ey] = EYES[i];
			const side = i ? 1 : -1;
			const open = (0.062 - 0.03 * g + 0.008 * tr) * (1 - 0.92 * mood.blink);
			fctx.save();
			fctx.translate(ex, ey);
			fctx.beginPath();
			fctx.ellipse(0, 0, 0.066, Math.max(0.004, open), side * 0.32 * g, 0, Math.PI * 2);
			fctx.fillStyle = '#120d0a';
			fctx.fill();
			fctx.clip();
			fctx.beginPath();
			fctx.arc(mood.look[0] * 0.018, mood.look[1] * 0.012, 0.047, 0, Math.PI * 2);
			fctx.fillStyle = g > 0.4 ? '#c8791f' : '#8a4f1c';
			fctx.fill();
			fctx.beginPath();
			fctx.arc(mood.look[0] * 0.022, mood.look[1] * 0.015, 0.026 + 0.008 * tr - 0.008 * g, 0, Math.PI * 2);
			fctx.fillStyle = '#080605';
			fctx.fill();
			fctx.beginPath();
			fctx.arc(mood.look[0] * 0.02 - 0.016, mood.look[1] * 0.014 - 0.018, 0.009 + 0.005 * tr, 0, Math.PI * 2);
			fctx.fillStyle = 'rgba(255,248,235,' + (0.55 + 0.4 * tr) + ')';
			fctx.fill();
			fctx.restore();
			// brow, drops and slants when guarded
			fctx.beginPath();
			fctx.moveTo(ex - side * 0.085, ey - 0.085 + 0.055 * g);
			fctx.lineTo(ex + side * 0.07, ey - 0.1 - 0.012 * g + 0.012 * tr);
			fctx.lineWidth = 0.022 + 0.014 * g;
			fctx.lineCap = 'round';
			fctx.strokeStyle = 'rgba(18,13,10,' + (0.35 + 0.6 * g) + ')';
			fctx.stroke();
		}
		// nose
		fctx.beginPath();
		fctx.ellipse(NOSE[0], NOSE[1], 0.082, 0.056, 0, 0, Math.PI * 2);
		fctx.fillStyle = '#0d0a09';
		fctx.fill();
		fctx.beginPath();
		fctx.ellipse(NOSE[0] - 0.025, NOSE[1] - 0.02, 0.022, 0.011, -0.3, 0, Math.PI * 2);
		fctx.fillStyle = 'rgba(255,255,255,.28)';
		fctx.fill();
		// mouth: flat snarl when guarded, soft smile when trusted
		const curve = 0.05 * tr - 0.03 * g;
		fctx.beginPath();
		fctx.moveTo(NOSE[0], NOSE[1] + 0.056);
		fctx.lineTo(NOSE[0], NOSE[1] + 0.1);
		fctx.moveTo(-0.13, NOSE[1] + 0.105 - curve * 0.6);
		fctx.quadraticCurveTo(-0.06, NOSE[1] + 0.105 + curve * 1.6, 0, NOSE[1] + 0.1);
		fctx.quadraticCurveTo(0.06, NOSE[1] + 0.105 + curve * 1.6, 0.13, NOSE[1] + 0.105 - curve * 0.6);
		fctx.lineWidth = 0.016;
		fctx.strokeStyle = 'rgba(13,10,9,.85)';
		fctx.stroke();
		if (g > 0.5) {
			// a little tooth
			fctx.fillStyle = 'rgba(245,238,222,' + (g - 0.5) * 2 + ')';
			for (const s of [-1, 1]) {
				fctx.beginPath();
				fctx.moveTo(s * 0.075, NOSE[1] + 0.112);
				fctx.lineTo(s * 0.055, NOSE[1] + 0.112);
				fctx.lineTo(s * 0.065, NOSE[1] + 0.15);
				fctx.fill();
			}
		}
	}

	function resize() {
		const rect = stage.getBoundingClientRect();
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const w = Math.max(2, Math.round(rect.width * dpr)),
			h = Math.max(2, Math.round(rect.height * dpr));
		for (const c of [furCanvas, faceCanvas]) {
			if (c.width !== w || c.height !== h) {
				c.width = w;
				c.height = h;
			}
		}
		// fit dog space (about 2.1 wide, 2.45 tall, centred near y=0.12) into the stage
		const s = Math.min(w / 2.15, h / 2.5);
		view.scl = [(s * 2) / w, (s * 2) / h];
		view.off = [0, -0.1 * view.scl[1]];
	}

	// ---------- WebGPU path ----------
	const WGSL = /* wgsl */ `
struct U {
	scl: vec2f, off: vec2f, ptr: vec2f, pvel: vec2f,
	time: f32, dt: f32, hackle: f32, trust: f32,
	act: f32, width: f32, pad1: f32, pad2: f32,
};
struct Strand { root: vec2f, flow: vec2f, outw: vec2f, len: f32, seed: f32, color: vec3f, heart: f32 };
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> strands: array<Strand>;

@group(1) @binding(0) var<storage, read_write> simState: array<vec4f>;

@compute @workgroup_size(64)
fn sim(@builtin(global_invocation_id) id: vec3u) {
	let i = id.x;
	if (i >= arrayLength(&strands)) { return; }
	let s = strands[i];
	var st = simState[i];
	let d = s.root - u.ptr;
	let dist2 = dot(d, d);
	let wide = u.act * exp(-dist2 / 0.9);
	let h = u.hackle * (0.5 + 0.5 * wide);
	let dir = normalize(mix(s.flow, s.outw, clamp(h * 1.15, 0.0, 1.0)));
	let L = s.len * (1.0 + 0.85 * h);
	var goal = dir * L;
	goal += h * 0.014 * vec2f(sin(u.time * 43.0 + s.seed * 60.0), cos(u.time * 37.0 + s.seed * 90.0));
	goal += 0.004 * vec2f(sin(u.time * 1.4 + s.root.y * 5.0 + s.seed * 6.0), cos(u.time * 1.1 + s.root.x * 4.0));
	var acc = (goal - st.xy) * 210.0 - st.zw * 13.0;
	let pet = u.act * exp(-dist2 / 0.028);
	acc += u.pvel * pet * 26.0 * (0.25 + 0.75 * u.trust);
	acc += normalize(d + vec2f(1e-5, 0.0)) * pet * 1.6;
	var vel = st.zw + acc * u.dt;
	var tip = st.xy + vel * u.dt;
	let m = length(tip);
	let cap = s.len * 2.4;
	if (m > cap) { tip = tip * (cap / m); vel *= 0.5; }
	simState[i] = vec4f(tip, vel);
}

@group(1) @binding(0) var<storage, read> drawState: array<vec4f>;

struct VOut { @builtin(position) pos: vec4f, @location(0) color: vec4f };

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VOut {
	let s = strands[ii];
	let st = drawState[ii];
	let t = f32(vi / 2u) / 4.0;
	let side = f32(vi % 2u) * 2.0 - 1.0;
	let p0 = s.root;
	let p2 = s.root + st.xy;
	let p1 = s.root + normalize(s.flow + s.outw * u.hackle) * s.len * 0.55 + st.xy * 0.2;
	let a = 1.0 - t;
	let p = a * a * p0 + 2.0 * a * t * p1 + t * t * p2;
	let tg = normalize(2.0 * a * (p1 - p0) + 2.0 * t * (p2 - p1) + vec2f(1e-6, 0.0));
	let n = vec2f(-tg.y, tg.x);
	let w = u.width * (1.0 - 0.88 * t) * (0.7 + 0.6 * s.seed);
	let q = p + n * side * w;
	var o: VOut;
	o.pos = vec4f(q.x * u.scl.x + u.off.x, -(q.y * u.scl.y + u.off.y), 0.0, 1.0);
	var c = s.color * mix(0.42, 1.18, t);
	// colder and darker while guarded
	c = mix(c, c * vec3f(0.72, 0.76, 0.95), u.hackle * 0.7);
	// the heart on the chest shows as trust builds
	let glow = smoothstep(0.45, 1.0, u.trust) * s.heart;
	let beat = 0.85 + 0.15 * sin(u.time * 5.2);
	c = mix(c, vec3f(0.95, 0.2, 0.26) * mix(0.55, 1.25, t) * beat, glow);
	let alpha = 0.92;
	o.color = vec4f(c * alpha, alpha);
	return o;
}

@fragment
fn fs(i: VOut) -> @location(0) vec4f { return i.color; }
`;

	async function startGPU() {
		if (!navigator.gpu || params.get('engine') === '2d') return false;
		let adapter;
		try {
			adapter = await navigator.gpu.requestAdapter();
		} catch (e) {
			return false;
		}
		if (!adapter) return false;
		const device = await adapter.requestDevice();
		const format = navigator.gpu.getPreferredCanvasFormat();

		const coarse = matchMedia('(pointer: coarse)').matches;
		const N = Number(params.get('n')) || (coarse ? 90000 : 180000);
		const data = buildStrands(N);
		const count = data.length / FLOATS;
		const strandBuf = device.createBuffer({ size: data.byteLength, usage: GPUBufferUsage.STORAGE, mappedAtCreation: true });
		new Float32Array(strandBuf.getMappedRange()).set(data);
		strandBuf.unmap();
		const init = new Float32Array(count * 4);
		for (let i = 0; i < count; i++) {
			init[i * 4] = data[i * FLOATS + 2] * data[i * FLOATS + 6];
			init[i * 4 + 1] = data[i * FLOATS + 3] * data[i * FLOATS + 6];
		}
		const stateBuf = device.createBuffer({ size: init.byteLength, usage: GPUBufferUsage.STORAGE, mappedAtCreation: true });
		new Float32Array(stateBuf.getMappedRange()).set(init);
		stateBuf.unmap();
		const uni = new Float32Array(16);
		const uniBuf = device.createBuffer({ size: uni.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });

		const module = device.createShaderModule({ code: WGSL });
		const info = await module.getCompilationInfo();
		if (info.messages.some((m) => m.type === 'error')) {
			console.warn('fur shader', info.messages.map((m) => m.lineNum + ': ' + m.message).join(' | '));
			return false;
		}
		device.addEventListener('uncapturederror', (e) => console.warn('WebGPU', e.error.message));
		const ctx = furCanvas.getContext('webgpu');
		if (!ctx) return false;
		ctx.configure({ device, format, alphaMode: 'premultiplied' });
		const sharedLayout = device.createBindGroupLayout({
			entries: [
				{ binding: 0, visibility: GPUShaderStage.COMPUTE | GPUShaderStage.VERTEX, buffer: { type: 'uniform' } },
				{ binding: 1, visibility: GPUShaderStage.COMPUTE | GPUShaderStage.VERTEX, buffer: { type: 'read-only-storage' } }
			]
		});
		const simLayout = device.createBindGroupLayout({
			entries: [{ binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } }]
		});
		const drawLayout = device.createBindGroupLayout({
			entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX, buffer: { type: 'read-only-storage' } }]
		});
		const simPipe = device.createComputePipeline({
			layout: device.createPipelineLayout({ bindGroupLayouts: [sharedLayout, simLayout] }),
			compute: { module, entryPoint: 'sim' }
		});
		const drawPipe = device.createRenderPipeline({
			layout: device.createPipelineLayout({ bindGroupLayouts: [sharedLayout, drawLayout] }),
			vertex: { module, entryPoint: 'vs' },
			fragment: {
				module,
				entryPoint: 'fs',
				targets: [
					{
						format,
						blend: {
							color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
							alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }
						}
					}
				]
			},
			primitive: { topology: 'triangle-strip' }
		});
		const shared = device.createBindGroup({
			layout: sharedLayout,
			entries: [
				{ binding: 0, resource: { buffer: uniBuf } },
				{ binding: 1, resource: { buffer: strandBuf } }
			]
		});
		const simBind = device.createBindGroup({ layout: simLayout, entries: [{ binding: 0, resource: { buffer: stateBuf } }] });
		const drawBind = device.createBindGroup({ layout: drawLayout, entries: [{ binding: 0, resource: { buffer: stateBuf } }] });
		if (engineEl) engineEl.textContent = 'WebGPU compute shader, ' + count.toLocaleString() + ' strands';

		return function frame(dt, simulate) {
			uni.set([view.scl[0], view.scl[1], view.off[0], view.off[1], mood.ptr[0], mood.ptr[1], mood.pvel[0], mood.pvel[1], mood.t, dt, mood.hackle, mood.trust, mood.active, 0.0052 * Math.sqrt(180000 / count), 0, 0]);
			device.queue.writeBuffer(uniBuf, 0, uni);
			const enc = device.createCommandEncoder();
			if (simulate) {
				const cp = enc.beginComputePass();
				cp.setPipeline(simPipe);
				cp.setBindGroup(0, shared);
				cp.setBindGroup(1, simBind);
				cp.dispatchWorkgroups(Math.ceil(count / 64));
				cp.end();
			}
			const rp = enc.beginRenderPass({
				colorAttachments: [{ view: ctx.getCurrentTexture().createView(), clearValue: params.has('red') ? { r: 1, g: 0, b: 0, a: 1 } : { r: 0, g: 0, b: 0, a: 0 }, loadOp: 'clear', storeOp: 'store' }]
			});
			rp.setPipeline(drawPipe);
			rp.setBindGroup(0, shared);
			rp.setBindGroup(1, drawBind);
			rp.draw(10, count);
			rp.end();
			device.queue.submit([enc.finish()]);
		};
	}

	// ---------- Canvas 2D fallback ----------
	function start2D() {
		const ctx = furCanvas.getContext('2d');
		const data = buildStrands(Number(params.get('n')) || 9000);
		const count = data.length / FLOATS;
		const st = new Float32Array(count * 4);
		for (let i = 0; i < count; i++) {
			st[i * 4] = data[i * FLOATS + 2] * data[i * FLOATS + 6];
			st[i * 4 + 1] = data[i * FLOATS + 3] * data[i * FLOATS + 6];
		}
		if (engineEl) engineEl.textContent = 'No WebGPU here, so this is the 2D fallback with ' + count.toLocaleString() + ' strands';
		return function frame(dt, simulate) {
			const w = furCanvas.width,
				h = furCanvas.height;
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.clearRect(0, 0, w, h);
			ctx.setTransform((view.scl[0] * w) / 2, 0, 0, (view.scl[1] * h) / 2, w / 2 + (view.off[0] * w) / 2, h / 2 + (view.off[1] * h) / 2);
			ctx.lineCap = 'round';
			ctx.lineWidth = 0.02;
			const glowAmt = Math.max(0, Math.min(1, (mood.trust - 0.45) / 0.55));
			for (let i = 0; i < count; i++) {
				const o = i * FLOATS,
					q = i * 4;
				const rx = data[o],
					ry = data[o + 1],
					len = data[o + 6],
					seed = data[o + 7];
				if (simulate) {
					const dx = rx - mood.ptr[0],
						dy = ry - mood.ptr[1];
					const d2 = dx * dx + dy * dy;
					const hk = mood.hackle * (0.5 + 0.5 * mood.active * Math.exp(-d2 / 0.9));
					const k = Math.min(1, hk * 1.15);
					let gx = data[o + 2] + (data[o + 4] - data[o + 2]) * k,
						gy = data[o + 3] + (data[o + 5] - data[o + 3]) * k;
					const gm = Math.hypot(gx, gy) || 1;
					const L = len * (1 + 0.85 * hk);
					gx = (gx / gm) * L + hk * 0.014 * Math.sin(mood.t * 43 + seed * 60);
					gy = (gy / gm) * L + hk * 0.014 * Math.cos(mood.t * 37 + seed * 90);
					let ax = (gx - st[q]) * 210 - st[q + 2] * 13,
						ay = (gy - st[q + 1]) * 210 - st[q + 3] * 13;
					const pet = mood.active * Math.exp(-d2 / 0.028);
					ax += mood.pvel[0] * pet * 26 * (0.25 + 0.75 * mood.trust);
					ay += mood.pvel[1] * pet * 26 * (0.25 + 0.75 * mood.trust);
					st[q + 2] += ax * dt;
					st[q + 3] += ay * dt;
					st[q] += st[q + 2] * dt;
					st[q + 1] += st[q + 3] * dt;
				}
				let r = data[o + 8],
					g = data[o + 9],
					b = data[o + 10];
				const hg = glowAmt * data[o + 11];
				r += (0.95 - r) * hg;
				g += (0.2 - g) * hg;
				b += (0.26 - b) * hg;
				const cool = 1 - mood.hackle * 0.2;
				ctx.strokeStyle = 'rgb(' + ((r * 255 * cool) | 0) + ',' + ((g * 255 * cool) | 0) + ',' + ((b * 255) | 0) + ')';
				ctx.beginPath();
				ctx.moveTo(rx, ry);
				ctx.lineTo(rx + st[q], ry + st[q + 1]);
				ctx.stroke();
			}
		};
	}

	// ---------- loop ----------
	(async function main() {
		resize();
		let frame = null;
		try {
			frame = await startGPU();
		} catch (e) {
			console.warn('WebGPU fur failed, falling back', e);
		}
		if (!frame) {
			frame = start2D();
		}
		new ResizeObserver(resize).observe(stage);
		let visible = true;
		new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(stage);
		let last = performance.now();
		function tick(now) {
			requestAnimationFrame(tick);
			if (!visible || document.hidden) {
				last = now;
				return;
			}
			const dt = Math.min(0.033, (now - last) / 1000);
			last = now;
			stepMood(dt);
			frame(dt, (!reduced || mood.inside) && !params.has('nosim'));
			drawFace();
		}
		requestAnimationFrame(tick);
		window.__dog = mood;
	})();
})();
