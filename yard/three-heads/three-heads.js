// Three heads, one die: canvas heads follow the pointer; a three.js d20 acts out a crypto roll.
(function () {
	const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const $ = (id) => document.getElementById(id);
	// ---------- 6 cerberus: three heads and a d20 ----------
	(function () {
		const yard = $('yard'),
			hc = $('heads'),
			mount = $('die-mount'),
			out = $('roll-out');
		if (!yard) return;
		const ctx = hc.getContext('2d');
		let W = 1,
			H = 1,
			dpr = 1;
		const target = { x: 0.5, y: 0.35, on: false };
		const heads = [
			{ bx: -0.3, k: 5, x: 0.3, y: 0.5, r: 0.062, tint: '#3a2b35' },
			{ bx: 0, k: 11, x: 0.5, y: 0.42, r: 0.074, tint: '#2c2029' },
			{ bx: 0.3, k: 2.6, x: 0.7, y: 0.5, r: 0.062, tint: '#3a2b35' }
		];
		let bark = 0;

		// three.js die
		let renderer, scene, camera, die;
		const normals = [];
		const roll = { t: 1, dur: 1.7, value: 20, from: null, qT: null, axis: null };
		if (window.THREE) {
			const T = window.THREE;
			try {
				renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
				mount.append(renderer.domElement);
				scene = new T.Scene();
				camera = new T.PerspectiveCamera(36, 1, 0.1, 50);
				camera.position.set(0, 7.4, 5.2);
				camera.lookAt(0, 0.4, 0);
				scene.add(new T.AmbientLight(0xffffff, 0.55));
				const key = new T.DirectionalLight(0xffe2b0, 1.1);
				key.position.set(3, 8, 4);
				scene.add(key);
				const geo = new T.IcosahedronGeometry(1, 0);
				die = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xf2a541, roughness: 0.42, metalness: 0.08, flatShading: true }));
				die.add(new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({ color: 0x3a2208 })));
				const pos = geo.getAttribute('position');
				for (let f = 0; f < 20; f++) {
					const c = new T.Vector3();
					for (let v = 0; v < 3; v++) c.add(new T.Vector3().fromBufferAttribute(pos, f * 3 + v));
					c.divideScalar(3);
					const n = c.clone().normalize();
					normals.push(n);
					const cv = document.createElement('canvas');
					cv.width = cv.height = 128;
					const g = cv.getContext('2d');
					g.fillStyle = '#2b1806';
					g.font = '400 72px "Bowlby One", "Arial Black", sans-serif';
					g.textAlign = 'center';
					g.textBaseline = 'middle';
					const label = String(f + 1) + (f + 1 === 6 || f + 1 === 9 ? '.' : '');
					g.fillText(label, 64, 70);
					const plane = new T.Mesh(new T.PlaneGeometry(0.62, 0.62), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true }));
					plane.position.copy(c.clone().multiplyScalar(1.012));
					plane.lookAt(c.clone().multiplyScalar(3));
					die.add(plane);
				}
				die.scale.setScalar(0.62);
				scene.add(die);
				settle(20, true);
			} catch (e) {
				renderer = null;
			}
		}
		function settle(value, instant) {
			const T = window.THREE;
			const up = new T.Vector3(0, 1, 0);
			const q = new T.Quaternion().setFromUnitVectors(normals[value - 1], up);
			const yaw = new T.Quaternion().setFromAxisAngle(up, instant ? 0.4 : Math.random() * Math.PI * 2);
			roll.qT = yaw.multiply(q);
			if (instant) {
				die.quaternion.copy(roll.qT);
				die.position.set(0, 0.53, 1.5);
			}
		}
		function throwDie() {
			const buf = new Uint32Array(1);
			let v;
			// rejection sampling so every face is equally likely
			do {
				crypto.getRandomValues(buf);
			} while (buf[0] >= 4294967280);
			v = (buf[0] % 20) + 1;
			roll.value = v;
			if (!renderer || reduced) {
				if (renderer) settle(v, true);
				announce(v);
				return;
			}
			settle(v, false);
			const T = window.THREE;
			roll.axis = new T.Vector3(Math.random() - 0.5, Math.random() * 0.4, Math.random() - 0.5).normalize();
			roll.fromX = (Math.random() < 0.5 ? -1 : 1) * 4.2;
			roll.t = 0;
			out.innerHTML = 'Rolling<small>picked by crypto.getRandomValues</small>';
		}
		function announce(v) {
			bark = 1;
			const word = v === 20 ? 'Natural 20. All three howl.' : v === 1 ? 'A 1. Even the left head winced.' : 'The dice say ' + v + '.';
			out.innerHTML = v + '<small>' + word + '</small>';
		}
		yard.addEventListener('click', throwDie);
		yard.addEventListener('keydown', (ev) => {
			if (ev.key === 'Enter' || ev.key === ' ') {
				ev.preventDefault();
				throwDie();
			}
		});
		yard.addEventListener('pointermove', (ev) => {
			const r = yard.getBoundingClientRect();
			target.x = (ev.clientX - r.left) / r.width;
			target.y = (ev.clientY - r.top) / r.height;
			target.on = true;
		});
		yard.addEventListener('pointerleave', () => (target.on = false));

		function size() {
			const r = yard.getBoundingClientRect();
			dpr = Math.min(window.devicePixelRatio || 1, 2);
			W = Math.round(r.width * dpr);
			H = Math.round(r.height * dpr);
			hc.width = W;
			hc.height = H;
			if (renderer) {
				renderer.setPixelRatio(dpr);
				renderer.setSize(r.width, r.height, false);
				renderer.domElement.style.width = renderer.domElement.style.height = '100%';
				camera.aspect = r.width / r.height;
				camera.updateProjectionMatrix();
			}
		}
		new ResizeObserver(size).observe(yard);
		size();

		function drawHead(h, look, i, time) {
			const u = Math.min(W, H * 1.4);
			const baseX = W / 2 + h.bx * u * 0.5,
				baseY = H + 10 * dpr;
			const hx = h.x * W,
				hy = h.y * H,
				r = h.r * u;
			// neck
			ctx.strokeStyle = h.tint;
			ctx.lineWidth = r * 1.25;
			ctx.lineCap = 'round';
			ctx.beginPath();
			ctx.moveTo(baseX, baseY);
			ctx.quadraticCurveTo(baseX + (hx - baseX) * 0.1, hy + (baseY - hy) * 0.35, hx, hy);
			ctx.stroke();
			const ang = Math.atan2(look.y - hy, look.x - hx);
			ctx.save();
			ctx.translate(hx, hy);
			// keep faces upright-ish: flip when looking left
			const flip = Math.cos(ang) < 0 ? -1 : 1;
			ctx.scale(flip, 1);
			const a = flip < 0 ? Math.PI - ang : ang;
			ctx.rotate(Math.max(-1.1, Math.min(1.1, a)));
			ctx.fillStyle = h.tint;
			// ears
			for (const s of [-1, 1]) {
				ctx.beginPath();
				ctx.moveTo(-r * 0.75, s * r * 0.35);
				ctx.lineTo(-r * 1.25, s * r * 1.25);
				ctx.lineTo(-r * 0.1, s * r * 0.85);
				ctx.fill();
			}
			// skull and snout
			ctx.beginPath();
			ctx.arc(0, 0, r, 0, Math.PI * 2);
			ctx.fill();
			const open = bark * (0.25 + 0.2 * Math.sin(time * 22 + i * 2));
			ctx.beginPath();
			ctx.moveTo(r * 0.3, -r * 0.62);
			ctx.lineTo(r * 1.75, -r * 0.3 - open * r);
			ctx.lineTo(r * 1.8, -r * 0.02 - open * r);
			ctx.lineTo(r * 0.4, r * 0.1);
			ctx.fill();
			ctx.beginPath();
			ctx.moveTo(r * 0.3, r * 0.05);
			ctx.lineTo(r * 1.6, r * 0.08 + open * r);
			ctx.lineTo(r * 1.5, r * 0.36 + open * r);
			ctx.lineTo(r * 0.2, r * 0.7);
			ctx.fill();
			// nose and eye
			ctx.fillStyle = '#0e0a0c';
			ctx.beginPath();
			ctx.arc(r * 1.74, -r * 0.2 - open * r, r * 0.15, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = '#f2a541';
			ctx.beginPath();
			ctx.ellipse(r * 0.3, -r * 0.32, r * 0.17, r * (0.1 + 0.07 * bark), 0.25, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = '#0e0a0c';
			ctx.beginPath();
			ctx.arc(r * 0.35, -r * 0.32, r * 0.07, 0, Math.PI * 2);
			ctx.fill();
			ctx.restore();
		}

		let last = performance.now(),
			visible = true;
		new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(yard);
		const v3 = window.THREE ? new window.THREE.Vector3() : null;
		function tick(now) {
			requestAnimationFrame(tick);
			if (!visible || document.hidden) {
				last = now;
				return;
			}
			const dt = Math.min(0.033, (now - last) / 1000);
			last = now;
			const time = now / 1000;
			bark *= Math.exp(-dt * 1.6);
			// where the heads look: the die while it flies, else the pointer, else the resting die
			let look = { x: W / 2, y: H * 0.62 };
			if (renderer) {
				const T = window.THREE;
				if (roll.t < 1) {
					roll.t = Math.min(1, roll.t + dt / roll.dur);
					const t = roll.t;
					const e = 1 - Math.pow(1 - t, 3);
					const spin = new T.Quaternion().setFromAxisAngle(roll.axis, 16 * Math.pow(1 - t, 2.2));
					die.quaternion.copy(roll.qT).multiply(spin);
					die.position.x = roll.fromX * (1 - e);
					die.position.z = 1.5 - 2 * (1 - e);
					die.position.y = 0.53 + Math.abs(Math.sin(t * Math.PI * 3.2)) * 2.4 * Math.pow(1 - t, 1.6);
					if (roll.t === 1) announce(roll.value);
				}
				renderer.render(scene, camera);
				v3.copy(die.position).project(camera);
				look = { x: (v3.x * 0.5 + 0.5) * W, y: (-v3.y * 0.5 + 0.5) * H };
			}
			if (target.on && roll.t >= 1) look = { x: target.x * W, y: target.y * H };
			ctx.clearRect(0, 0, W, H);
			heads.forEach((h, i) => {
				const u = Math.min(W, H * 1.4);
				const homeX = 0.5 + (h.bx * u * 0.9) / W,
					homeY = i === 1 ? 0.27 : 0.36;
				const gx = homeX + (look.x / W - homeX) * 0.28,
					gy = homeY + (look.y / H - homeY) * 0.3 + (reduced ? 0 : Math.sin(time * 1.3 + i * 2.1) * 0.008);
				const k = Math.min(1, dt * h.k);
				h.x += (gx - h.x) * k;
				h.y += (gy - h.y) * k;
			});
			// back heads first
			[0, 2, 1].forEach((i) => drawHead(heads[i], look, i, time));
		}
		requestAnimationFrame(tick);
	})();
})();
