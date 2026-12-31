// Run from the repo root. No server, service worker or module fetch is required on file://.
import { cp, readFile, mkdir, writeFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const dir = resolve(process.argv[2] ?? 'dist/jade-offline')
const entry = resolve('JadeOffline.jsx')
const result = await build({
  configFile: false,
  base: './',
  plugins: [{
    name: 'jade-local-entry',
    resolveId(id) { if (id === entry) return entry },
    load(id) {
      if (id === entry) return `
        import { createRoot } from 'react-dom/client'
        import { MemoryRouter } from 'react-router-dom'
        import { JadeCircuit } from './src/routes/JadeCircuit'
        import './src/styles/tailwind.css'
        createRoot(document.getElementById('root')).render(
          <MemoryRouter initialEntries={['/jade-circuit']}>
            <JadeCircuit homeURL="https://aainakishore.github.io/cs-mastery/" />
          </MemoryRouter>
        )
      `
    },
  }, react(), tailwindcss()],
  define: { 'process.env.NODE_ENV': '"production"' },
  build: { rolldownOptions: { output: { codeSplitting: false } }, write: false, copyPublicDir: false, lib: { entry, formats: ['iife'], name: 'JadeCircuit' } },
})
const files = [result].flat().flatMap(build => build.output)
const code = files.find(asset => asset.type === 'chunk').code
const css = files.find(asset => asset.fileName.endsWith('.css')).source
await mkdir(dir, {recursive: true})
await cp('public/jade', join(dir, 'jade'), {recursive: true, filter: path => !path.endsWith('.glb')})
const models = await Promise.all(['Original','Revised'].map(async name => {
  const bytes = await readFile('public/jade/court/'+name+'.glb')
  return '<script type="application/octet-stream" id="glb-'+name+'">data:model/gltf-binary;base64,'+bytes.toString('base64')+'</script>'
}))
await writeFile(join(dir, 'Bellvine.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Jade Circuit · Bellvine Hollow</title><style>${css}</style></head>
<body>${models.join("")}<div id="root"></div><script>${code.replaceAll(/<\/script/gi,'<\\/script')}</script></body></html>`)
console.log('Exported local game to', dir)
