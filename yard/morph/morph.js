// Morph: a blog list whose cards turn into the post with a same-document view transition.
(function () {
	const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const $ = (id) => document.getElementById(id);
	const POSTS = [
		['W50', 'December 13, 2026', 'One spell name stalled the whole table', "Test pass 23 ran the SRD, the Kibbles pack and both together at once, and found a bug where one spell's name could quietly freeze a player's phone for the rest of the night.", '#f2a541', '#ec4a57'],
		['W49', 'December 6, 2026', 'Eight classes from one designer', "All eight of KibblesTasty's free classes are in Cerberus's Kibbles pack for the next update. Then we went back over every feature that only spent a use and made it actually play.", '#7fb8a4', '#f2a541'],
		['W48', 'November 29, 2026', "It's out. Now the real players show up", 'Cerberus 1.0 went out on the App Store for iPhone and iPad. Then the first real players found what nineteen test passes never did.', '#ec4a57', '#efe6d3'],
		['W47', 'November 22, 2026', 'Same test, three models', 'We ran the same player test on Fable, Opus and Sonnet to see who should do our testing. Plus the app got its face: a dog.', '#9aa7e8', '#f2a541'],
		['W46', 'November 15, 2026', 'We counted the features that did nothing', 'Test passes kept finding major bugs, so we stopped and asked why. The answer was a pile of class features that were only text on a card.', '#d9c27a', '#7fb8a4'],
		['W45', 'November 8, 2026', 'We played it as a total newbie', 'Cerberus got a shelf of ready-to-play heroes, rules words that explain themselves on a tap, and reactions that make the table wait.', '#7fb8a4', '#ec4a57'],
		['W44', 'November 1, 2026', 'Brew it, try it, play it', 'Cerberus got a homebrew workshop that brews anything from a magic item to a whole class and tries it on a test hero first.', '#f2a541', '#9aa7e8'],
		['W43', 'October 25, 2026', 'A monster is just a hero the DM runs', 'The DM got the same combat wheel the players have, and monster hits now land conditions on heroes\' phones.', '#ec4a57', '#d9c27a'],
		['W42', 'October 18, 2026', 'The sword actually caught fire', 'Every SRD magic item now does something on the sheet, level ups get a gold burst, and the dice roller turned into a shaker.', '#f2a541', '#ec4a57'],
		['W41', 'October 11, 2026', 'The week Cerberus got a DM', 'A DM screen that runs the fight, damage that lands where it is aimed, and a playtest that found 101 things.', '#9aa7e8', '#efe6d3'],
		['W40', 'October 10, 2026', 'From an empty repo to a combat wheel', 'A character builder, a tap-to-roll table sheet and three versions of a combat screen in seven days.', '#d9c27a', '#f2a541']
	];
	const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

	// ---------- 2 view transitions ----------
	(function () {
		const body = $('vt-body'),
			url = $('vt-url');
		if (!body) return;
		const cover = (p) => '<div class="cover" style="--c1:' + p[4] + ';--c2:' + p[5] + '">' + p[0] + '</div>';
		function list() {
			url.textContent = 'allbark.dev/devlog/';
			body.innerHTML =
				'<ul class="vt-list">' +
				POSTS.slice(0, 4)
					.map((p, i) => '<li><button class="vt-card" type="button" data-i="' + i + '">' + cover(p) + '<span><span class="meta" style="display:block">' + p[0] + ' · ' + p[1] + '</span><span class="vt-title" style="display:block">' + esc(p[2]) + '</span></span></button></li>')
					.join('') +
				'</ul>';
		}
		function post(i) {
			const p = POSTS[i];
			url.textContent = 'allbark.dev/devlog/2026/' + p[0].toLowerCase() + '/';
			body.innerHTML = '<article class="vt-post"><button class="back" type="button">← All posts</button>' + cover(p) + '<div><p class="meta">' + p[0] + ' · ' + p[1] + '</p><h3 class="vt-title">' + esc(p[2]) + '</h3></div><p class="body">' + esc(p[3]) + '</p><p class="body">The rest of the post would go here. Hit back and the cover and title fly home to their card.</p></article>';
			body.dataset.open = i;
		}
		function name(el, on) {
			if (!el) return;
			el.querySelector('.cover').style.viewTransitionName = on ? 'vt-cover' : '';
			el.querySelector('.vt-title').style.viewTransitionName = on ? 'vt-title' : '';
		}
		function go(update, before, after) {
			if (!document.startViewTransition || reduced) {
				update();
				return;
			}
			before();
			const t = document.startViewTransition(() => {
				update();
				after();
			});
			t.finished.finally(() => body.querySelectorAll('.cover,.vt-title').forEach((e) => (e.style.viewTransitionName = '')));
		}
		body.addEventListener('click', (ev) => {
			const card = ev.target.closest('.vt-card');
			if (card) {
				const i = +card.dataset.i;
				go(
					() => post(i),
					() => name(card, true),
					() => name(body.querySelector('.vt-post'), true)
				);
				return;
			}
			if (ev.target.closest('.back')) {
				const i = +body.dataset.open;
				go(
					list,
					() => name(body.querySelector('.vt-post'), true),
					() => name(body.querySelector('.vt-card[data-i="' + i + '"]'), true)
				);
			}
		});
		list();
	})();
})();
