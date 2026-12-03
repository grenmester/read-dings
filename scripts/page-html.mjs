// After the build, writes one HTML file per page so each is served with its own title,
// description and address. Without this, every page arrives claiming to be the home page.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { runnerImport } from 'vite'

const load = async (file) => (await runnerImport(file, { configFile: false })).module
const { ROUTES } = await load('./src/content/pages.ts')
const { pageHtml } = await load('./src/lib/pageHtml.ts')

const html = readFileSync('dist/index.html', 'utf8')
for (const path of ROUTES) {
  mkdirSync(`dist${path}`, { recursive: true })
  writeFileSync(`dist${path === '/' ? '' : path}/index.html`, pageHtml(html, path))
}
console.log(`wrote ${ROUTES.length} pages`)
