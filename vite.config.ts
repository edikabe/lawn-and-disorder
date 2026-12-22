import { defineConfig, type Plugin } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'

// Ship two standalone pages. A classic inline script works even under file://.
// The original font licence must travel with every offline copy.
function offlinePages(): Plugin {
  return {
    name: 'offline-pages',
    apply: 'build',
    writeBundle(_, bundle) {
      const files = Object.values(bundle)
      const js = files.find((file) => file.type === 'chunk' && file.isEntry)
      const css = files.find((file) => file.fileName.endsWith('.css'))
      if (
        js?.type !== 'chunk' ||
        css?.type !== 'asset' ||
        js.imports.length ||
        js.exports.length
      )
        throw new Error('Expected self-contained JS and CSS')
      const html =
        readFileSync('src/index.html', 'utf8').replace(
          '<script type="module" src="./game.ts"></script>',
          () =>
            `<style>${css.source}</style>\n<script>"use strict";\n${js.code}</script>`,
        ) +
        '<!--\n' +
        readFileSync('assets/OFL.txt', 'utf8') +
        '-->\n'
      if (!html.includes(js.code)) throw new Error('Missing game entry')
      writeFileSync('index.html', html)
      writeFileSync(
        'debug.html',
        html.replace('<html lang="fr">', '<html lang="fr" data-debug>'),
      )
    },
  }
}

export default defineConfig({
  root: 'src',
  plugins: [offlinePages()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    // Preserve names for Playwright's frame-by-frame simulation checks.
    minify: false,
    lib: { entry: 'game.ts', formats: ['es'], fileName: 'game' },
  },
})
