// The dog ate my blog post: real HTML painted through a canvas (HTML-in-canvas), with bites.
(function () {
	const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const $ = (id) => document.getElementById(id);
	function hicSupported() {
		const c = document.createElement('canvas');
		return typeof c.getContext('2d').drawElementImage === 'function';
	}
	// ---------- 5 chew (HTML-in-canvas) ----------
	(function () {
		const canvas = $('chew-canvas'),
			card = $('chew-card'),
			stage = $('chew-stage'),
			note = $('chew-note');
		if (!canvas) return;
		const biteBtn = $('chew-bite'),
			resetBtn = $('chew-reset');
		if (!hicSupported()) {
			// plain version: lift the card out of the canvas so it is a normal element
			stage.classList.add('plain');
			stage.replaceChildren(card);
			biteBtn.disabled = true;
			resetBtn.disabled = true;
			note.textContent = 'Needs Chrome 157 or newer. This is the same card as plain HTML.';
			return;
		}
		canvas.setAttribute('content', 'drawable');
		card.setAttribute('drawable', '');
		const ctx = canvas.getContext('2d');
		let bites = [];
		let ptr = null;
		let lift = 0;
		let t0 = performance.now();
		let cardRect = { x: 0, y: 0, w: 0, h: 0 };
		function size() {
			const r = canvas.getBoundingClientRect();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = Math.round(r.width * dpr);
			canvas.height = Math.round(r.height * dpr);
			draw();
		}
		function draw() {
			const dpr = canvas.width / canvas.getBoundingClientRect().width || 1;
			const W = canvas.width,
				H = canvas.height;
			const cw = card.offsetWidth * dpr,
				ch = card.offsetHeight * dpr;
			const x0 = Math.round((W - cw) / 2),
				y0 = Math.round((H - ch) / 2);
			cardRect = { x: x0, y: y0, w: cw, h: ch };
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.globalCompositeOperation = 'source-over';
			ctx.clearRect(0, 0, W, H);
			const time = (performance.now() - t0) / 1000;
			try {
				if (lift < 0.01 || reduced) {
					place(x0, y0, dpr);
				} else {
					// draw the element in vertical strips, each lifted by a ripple centred on the pointer
					const strips = 48;
					const sw = cw / strips;
					for (let i = 0; i < strips; i++) {
						const sx = x0 + i * sw;
						const d = (sx + sw / 2 - ptr.x) / (cw * 0.22);
						const wave = Math.exp(-d * d) * lift;
						const dy = -wave * 16 * dpr + Math.sin(d * 3 - time * 5) * wave * 3 * dpr;
						ctx.save();
						ctx.beginPath();
						ctx.rect(sx - 0.5, 0, sw + 1, H);
						ctx.clip();
						place(x0, y0 + dy, dpr);
						// shade the slope so the lift reads as paper
						ctx.fillStyle = 'rgba(30,20,10,' + Math.min(0.22, Math.abs(d) * wave * 0.25) + ')';
						ctx.fillRect(sx - 0.5, y0 + dy, sw + 1, ch);
						ctx.restore();
					}
				}
			} catch (e) {
				// Before the first paint there is no snapshot of the card yet; the paint event redraws.
				if (/paint record/i.test(e.message)) return;
				note.textContent = 'The canvas refused to paint the card: ' + e.message;
				return;
			}
			// bites: punch scalloped holes through the painted element
			ctx.globalCompositeOperation = 'destination-out';
			for (const b of bites) {
				const grow = Math.min(1, (performance.now() - b.at) / 180);
				for (const s of b.scallops) {
					ctx.beginPath();
					ctx.arc(x0 + b.x * cw + s[0] * dpr, y0 + b.y * ch + s[1] * dpr, s[2] * dpr * grow, 0, Math.PI * 2);
					ctx.fill();
				}
			}
			ctx.globalCompositeOperation = 'source-over';
		}
		function place(x, y, dpr) {
			const m = ctx.drawElementImage(card, x, y);
			// keep the browser's hit testing lined up with where the card was painted
			if (m && canvas.updateElementGeometry) {
				try {
					canvas.updateElementGeometry(card, { canvasTransform: m });
				} catch (e) {}
			} else if (m && card.style) {
				card.style.transform = m.toString();
			}
		}
		function loop() {
			const target = ptr ? 1 : 0;
			lift += (target - lift) * 0.12;
			const busy = lift > 0.01 || bites.some((b) => performance.now() - b.at < 220);
			if (busy) draw();
			requestAnimationFrame(loop);
		}
		canvas.addEventListener('paint', draw);
		new ResizeObserver(size).observe(canvas);
		canvas.addEventListener('pointermove', (ev) => {
			const r = canvas.getBoundingClientRect();
			const k = canvas.width / r.width;
			ptr = { x: (ev.clientX - r.left) * k, y: (ev.clientY - r.top) * k };
		});
		canvas.addEventListener('pointerleave', () => (ptr = null));
		biteBtn.addEventListener('click', () => {
			// bites land on the edges, working inwards
			const edge = Math.floor(Math.random() * 4);
			const along = 0.12 + Math.random() * 0.76;
			const pos = [
				[along, 0],
				[1, along],
				[along, 1],
				[0, along]
			][edge];
			const r = 30 + Math.random() * 16;
			const scallops = [];
			for (let i = -2; i <= 2; i++) {
				const horiz = edge % 2 === 0;
				const off = i * r * 0.55;
				const depth = r * (0.55 - Math.abs(i) * 0.14);
				const inward = edge === 0 || edge === 3 ? 1 : -1;
				scallops.push(horiz ? [off, inward * depth * 0.5, r * 0.48] : [inward * depth * 0.5, off, r * 0.48]);
			}
			bites.push({ x: pos[0], y: pos[1], scallops, at: performance.now() });
			note.textContent = bites.length + (bites.length === 1 ? ' bite. The text is still real.' : ' bites. The text is still real.');
			draw();
		});
		resetBtn.addEventListener('click', () => {
			bites = [];
			note.textContent = '';
			draw();
		});
		size();
		loop();
	})();
})();
