import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const dir=fileURLToPath(new URL('.',import.meta.url))
const test=process.argv.includes('--test')
const pack=await build({entryPoints:[dir+'app.js'],bundle:true,write:false,minify:true,legalComments:'inline',define:{__TEST__:String(test)}})
const js=pack.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const html=readFileSync(dir+'visor.html','utf8').replace('/*BUNDLE*/',()=>js)
mkdirSync('dist',{recursive:true})
writeFileSync('dist/Invernadero_02D'+(test?'_test':'')+'.html',html.replace('</html>',()=>'<!--\n'+readFileSync('node_modules/three/LICENSE','utf8')+'-->\n</html>'))
