'use strict';

const
	gulp = require('gulp'),
	sass = require('gulp-sass')(require('sass')),
	plumber = require('gulp-plumber'),
	autoprefixer = require('gulp-autoprefixer'),
	rigger = require('gulp-rigger'),
	uglify = require('gulp-uglify'),
	cssmin = require('gulp-clean-css'),
	{ rimraf } = require('rimraf'),
	browserSync = require('browser-sync').create();

const path = {
	build: {
		root:       'BUILD/',
		js:         'BUILD/js/',
		css:        'BUILD/css/',
		img:        'BUILD/img/',
		animation:  'BUILD/animation/',
	},
	src: {
		static:     'SRC/*.{png,ico,svg,webmanifest,pdf}',
		html:       'SRC/*.html',
		js:         'SRC/js/*.js',
		style:      'SRC/style/*.*css',
		img:        'SRC/img/**/*.*',
		// The other four headings use generated display copies in BUILD.
		animation:  'SRC/animation/{hdr-intro.lottie,hdr-logo.lottie,hdr-pages.lottie,map.json}',
	},
	watch: {
		html:       'SRC/**/*.html',
		js:         'SRC/js/**/*.js',
		style:      'SRC/style/**/*.*css',
		img:        'SRC/img/**/*.*',
		animation:  'SRC/animation/**/*.*',
	},
	clean: './BUILD'
};

const config = {
	server: {
		baseDir: "./BUILD"
	},
	tunnel: false,
	host: 'localhost',
	port: 3001,
	logPrefix: "Sharamoff"
};

gulp.task('vendor:build', () => gulp.src('SRC/vendor/**/*').pipe(gulp.dest('BUILD/vendor/')));

gulp.task('html:build', () => {
	return gulp.src(path.src.html)
		.pipe(rigger())
		.pipe(gulp.dest(path.build.root))
		.pipe(browserSync.stream())
});

gulp.task('static:build', () => {
	return gulp.src(path.src.static)
		.pipe(gulp.dest(path.build.root))
		.pipe(browserSync.stream())
});

gulp.task('js:build', () => {
	return gulp.src(path.src.js)
		.pipe(rigger())
		.pipe(uglify())
		.pipe(gulp.dest(path.build.js))
		.pipe(browserSync.stream())
});

gulp.task('style:build', () => {
	return gulp.src(path.src.style)
		.pipe(plumber())
		.pipe(sass({
			sourceMap: false,
			errLogToConsole: true
		}))
		.pipe(autoprefixer())
		.pipe(cssmin())
		.pipe(gulp.dest(path.build.css))
		.pipe(browserSync.stream())
});

gulp.task('image:build', () => {
	return gulp.src(path.src.img)
		.pipe(gulp.dest(path.build.img))
		.pipe(browserSync.stream())
});

function copyAnimations() {
	return gulp.src(path.src.animation)
		.pipe(gulp.dest(path.build.animation))
		.pipe(browserSync.stream())
}

// Generate a transparent display copy without editing the original export or archive.
async function transparentMapHeading() {
	const fs = require('node:fs/promises');
	const map = JSON.parse(await fs.readFile('animations/hdr-map.json', 'utf8'));
	// The moving curtain originally hid the right half of the circle with grey paint.
	// Use its animation as an inverted alpha matte so the page shows through.
	const curtain = map.layers.find(layer => layer.nm === 'b-curt');
	const circle = map.layers.find(layer => layer.nm === 'b-circle');
	// Align the path centre with its anchor (the export adds 0.25 px below the canvas).
	circle.shapes[0].it.find(item => item.ty === 'tr').p.k[1] = circle.ks.a.k[1];
	map.layers = map.layers.filter(layer => layer.nm !== 'bk' && layer !== curtain);
	curtain.td = 1;
	circle.tt = 2;
	map.layers.splice(map.layers.indexOf(circle), 0, curtain);
	await fs.mkdir(path.build.animation, { recursive: true });
	await fs.writeFile(path.build.animation + 'hdr-map-transparent.json', JSON.stringify(map));
}

function syncDiscMotion({ p, s }) {
	// Use the same progress for centre and radius so the lower edge stays between its endpoint heights.
	for (const frame of [75, 575]) {
		const position = p.k.find(key => key.t === frame);
		const scale = s.k.find(key => Math.round(key.t) === frame);
		position.t = scale.t;
		for (const side of ['i', 'o']) {
			position[side] = { x: scale[side].x[1], y: scale[side].y[1] };
		}
		delete position.to;
		delete position.ti;
	}
}

// Keep the visible width monotonic when the disc and curtain travel together.
function slideTogether(disc, curtain, frame, start, end) {
	for (const layer of [disc, curtain]) {
		const keys = layer.ks.p.k;
		const index = keys.findIndex(key => Math.round(key.t) === frame);
		keys[index] = { t: start, s: keys[index].s, o: { x: 0.46, y: 0 }, i: { x: 0.5, y: 1 } };
		keys[index + 1].t = end;
	}
}

// The original 30 fps composition holds from frame 220 until the exit at 823.
function shortenSchemesHold(animation) {
	const exitStart = 823;
	const trim = animation.op - animation.ip - 20 * animation.fr;
	function shiftExit(property) {
		if (!property || typeof property !== 'object') return;
		if (property.a === 1 && Array.isArray(property.k)) {
			for (const key of property.k) {
				if (key.t >= exitStart) key.t -= trim;
			}
			return;
		}
		for (const child of Object.values(property)) shiftExit(child);
	}
	for (const layer of animation.layers) {
		if (layer.op >= exitStart) layer.op -= trim;
		shiftExit(layer);
	}
	animation.op -= trim;
}

async function fittedHeading(name) {
	const fs = require('node:fs/promises');
	const animation = JSON.parse(await fs.readFile(`animations/hdr-${name}.json`, 'utf8'));
	const disc = animation.layers.find(layer => layer.nm === 'b-circle');
	const curtain = animation.layers.find(layer => layer.nm === 'b-curt');
	if (name === 'socialmedia') {
		// Keep the matte over the moving right edge until the full disc is visible.
		curtain.op = 541;
		curtain.ks.p.k.at(-1).s[0] = animation.w / 2 + 258;
		curtain.ks.p.k[2].t = 530;
		slideTogether(disc, curtain, 530, 530, 540);
	} else {
		const start = animation.layers.find(layer => layer.nm === 'b-sb').op;
		const radius = disc.shapes[0].it.find(item => item.ty === 'el').s.k[0] / 2;
		curtain.ip = start;
		curtain.ks.p.k[0].s[0] = curtain.ks.p.k[1].s[0] - radius;
		if (name === 'illustration') {
			syncDiscMotion(disc.ks);
			slideTogether(disc, curtain, 95, start, start + 14);
		} else {
			slideTogether(disc, curtain, 120, start, start + 14);
			// Remove the outward control handle on the return to centre.
			curtain.ks.p.k.at(-1).s[0] = curtain.ks.p.k[0].s[0];
			slideTogether(disc, curtain, 868, 868, 877);
			shortenSchemesHold(animation);
		}
	}
	await fs.mkdir(path.build.animation, { recursive: true });
	await fs.writeFile(`${path.build.animation}hdr-${name}-fit.json`, JSON.stringify(animation));
}

const fittedNames = ['illustration', 'schemes', 'socialmedia'];
const headingSources = ['map', ...fittedNames].map(name => `animations/hdr-${name}.json`);
gulp.task('animation:illustration', () => fittedHeading('illustration'));
gulp.task('animation:headings', gulp.parallel(transparentMapHeading, () => Promise.all(fittedNames.map(fittedHeading))));
gulp.task('animation:build', gulp.parallel(copyAnimations, 'animation:headings'));

gulp.task('build', gulp.parallel(
		'vendor:build',
		'html:build',
		'static:build',
		'js:build',
		'style:build',
		'image:build',
		'animation:build'
	)
);


gulp.task('watch', () => {
	gulp.watch(path.src.static,       gulp.series('static:build'));
	gulp.watch(path.watch.html,       gulp.series('html:build'));
	gulp.watch('SRC/vendor/**/*', gulp.series('vendor:build'));
	gulp.watch(path.watch.js,         gulp.series('js:build'));
	gulp.watch(path.watch.style,      gulp.series('style:build'));
	gulp.watch(path.watch.img, 	      gulp.series('image:build'));
	gulp.watch([path.watch.animation, ...headingSources], gulp.series('animation:build'));
});


gulp.task('webserver', () => {
	browserSync.init(config);
});


gulp.task('clean', () => rimraf(path.clean));


gulp.task('default', gulp.series('build', gulp.parallel('webserver', 'watch')));
