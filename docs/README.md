# Gvinico project documentation

Gvinico is a single-page case study in [Ihar Sharamau’s portfolio](https://www.sharamoff.com/). The Georgian wine project has closed. The page preserves the work on its visual identity, illustrations, interface, and motion design. See the [project overview](../README.md).

- [English copy](case-study-copy.md) covers the portfolio introduction, design decisions, gallery captions and links.
- [Architecture](architecture.md) maps sections to styles, scripts, and assets.
- [Project rules](rules.md) cover editing, protected artwork, and verification.
- [Mobile layout and motion](motion-review.md) describes the implemented interaction modes, timing, and browser checks.
- [Production audit](performance.md) records Lighthouse results, browser checks and proposed optimisations.
- [Hosting checklist](hosting.md) lists server settings, verification steps and a request for hosting support.

## Local development

Run these commands from the repository root with Node.js and npm installed. Skip the first command if dependencies are already installed.

```sh
npm install
npx gulp
```

Gulp builds the site, starts BrowserSync at [localhost:3001](http://localhost:3001), and watches for changes. The runtime loads local libraries and fonts. External destinations and the interactive map require internet access. Press Ctrl+C to stop the server.

Run `npx gulp build` for a single build or `npx gulp --tasks-simple` to list tasks without writing files. [package.json](../package.json) defines no npm start or test scripts.

## Build pipeline

The [Gulp configuration](../gulpfile.js) runs seven tasks in parallel during `build`. Each can also run independently, for example `npx gulp style:build`.

| Task | Input | Processing and output |
| --- | --- | --- |
| `html:build` | `SRC/*.html` | Rigger → `BUILD/` |
| `static:build` | `SRC/*.{png,ico,svg,webmanifest,pdf}` | Copy icons, manifest, and PDF to the root of `BUILD/` |
| `style:build` | `SRC/style/*.*css` | Sass, Autoprefixer, CSS minification → `BUILD/css/` |
| `js:build` | `SRC/js/*.js` | Rigger, Uglify → `BUILD/js/` |
| `image:build` | `SRC/img/**/*.*` | Copy to `BUILD/img/` |
| `vendor:build` | `SRC/vendor/**/*` | Copy browser libraries, WASM, fonts and licences to `BUILD/vendor/` |
| `animation:build` | Three heading packages and `map.json` in `SRC/animation/`, four heading sources in `animations/` | Copy intro, logo, pages and the map. Generate the transparent map heading and fitted illustration, schemes and social media headings. |

The HTML, JavaScript, and style watchers include subdirectories. Their build tasks read only top-level entries in the corresponding source directories. To include a nested file, import it, use a Rigger include, or update the input pattern.

## Clean build

Regular builds and watch mode leave stale output after a source file is renamed or deleted. Stop the watcher and review Git changes before rebuilding from scratch. **The clean task deletes the entire `BUILD/` directory, including files with no source copy.** Save any work you need first.

```sh
npx gulp clean
npx gulp build
```

The clean task returns the promise from the named `rimraf` export in rimraf 6. It also works when the output directory is already absent. The build recreates `BUILD/`, which Git tracks.

Run `npx gulp static:build` to update only the root assets. With `npx gulp` running, adding or changing a matching file in the root of `SRC/` triggers this task automatically.

## Hosting

For server settings and post-deployment checks, see the [hosting checklist](hosting.md).

Upload the contents of `BUILD/` to [the case study directory](https://www.sharamoff.com/_gvinico/). The entry point is `/_gvinico/index.html`. Preserve filename case and serve `vendor/dotlottie-player.wasm` as `application/wasm`. Allow direct downloads of `.lottie` files. Both PDF links use the original `Gvinico Website Screenshots.pdf`.

The published `animation/` directory contains eight files. When updating in place, remove stale `hdr-illustration.lottie`, `hdr-map.lottie`, `hdr-schemes.lottie` and `hdr-socialmedia.lottie` from that directory. Keep the corresponding JSON files. Purge any hosting cache for this path and verify all seven headings, the regional map, the PDF and the [social preview](https://www.sharamoff.com/_gvinico/gvinico-share.png).
