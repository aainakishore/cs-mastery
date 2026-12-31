import fs from 'node:fs'
import {rollup} from 'rollup'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const dir=process.argv[2]||'/tmp', folder=fileURLToPath(new URL('.',import.meta.url))
const bundle=await rollup({input:folder+'viewer.mjs',plugins:[{name:'three',resolveId(id){if(id.startsWith('three'))return fileURLToPath(import.meta.resolve(id))}}]})
const code=(await bundle.generate({format:'iife'})).output[0].code
let html=fs.readFileSync(folder+'page.html','utf8')
for(let [id,path] of Object.entries({atlas:dir+'/faces.png',court:'public/jade/court/Revised.glb',oldman:dir+'/../JadeRig/Swordsman.glb',oldwen:dir+'/../JadeRig/Sui-Wen.glb',keeperM:dir+'/../River/Swordsman.glb',keeperW:dir+'/../River/Sui-Wen.glb',man:dir+'/Swordsman.glb',wen:dir+'/Sui-Wen.glb'}))html+='<script type="application/octet-stream" id="'+id+'">'+fs.readFileSync(path).toString('base64')+'</script>'
fs.writeFileSync(resolve(dir,'Review.html'),html+'<script>'+code.replaceAll('</script','<\\/script')+'</script>')
