// The yard: shared bits for every experiment page. Each chip with data-test says whether the
// visitor's browser runs the effect. Experiments may add tests to window.yardTests first.
(function () {
	const tests = Object.assign(
		{
			vt: () => !!document.startViewTransition,
			sda: () => CSS.supports('animation-timeline: view()'),
			anchor: () => CSS.supports('position-area: top') && 'popover' in HTMLElement.prototype,
			hic: () => typeof document.createElement('canvas').getContext('2d').drawElementImage === 'function',
			webgl: () => {
				const c = document.createElement('canvas');
				return !!(c.getContext('webgl2') || c.getContext('webgl'));
			},
			webgpu: () => !!navigator.gpu
		},
		window.yardTests || {}
	);
	document.querySelectorAll('.chip[data-test]').forEach((chip) => {
		let ok = false;
		try {
			ok = tests[chip.dataset.test]();
		} catch (e) {}
		const b = document.createElement('b');
		b.textContent = ok ? 'Running in your browser' : 'Not in your browser, showing the plain version';
		if (!ok) b.className = 'off';
		chip.append(b);
	});
})();
