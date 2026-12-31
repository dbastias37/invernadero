// BROWSER=/ruta/chromium node scripts/miniaturas-cafe.js
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
const bundle=await build({stdin:{resolveDir:process.cwd(),contents:`
 import * as T from 'three'
 import {maquina} from './src/cafe/modelos.js'
 import {tazon,disenos} from './src/cafe/loza.js'
 import {instalarTipos} from './src/menu/tipos.js'
 window.listo=instalarTipos(document).then(()=>{
 const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
 r.setSize(224,224)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.01,5)
 const luz=new T.DirectionalLight(0xfff4e6,1.9),borde=new T.DirectionalLight(0xfff8ec,1.5)
 luz.position.set(-1,1.5,1.7);borde.position.set(1,1,-1)
 scene.add(luz,borde,new T.HemisphereLight(0xffffff,0xdcd2ca,1.85))
 const g=new T.Group()
 scene.add(g)
 const fotos=window.fotos={}
 function foto(id){
  r.render(scene,cam)
  fotos[id]=r.domElement.toDataURL('image/webp',.9).split(',')[1]
 }
 maquina(g).actualizar(.78,0)
 cam.position.set(.4,.39,.9);cam.lookAt(0,.19,0)
 foto('cafetera')
 g.clear()
 const modelo=tazon(g)
 modelo.llenar(0,new T.Vector3(0,1,0))
 cam.position.set(.06,.133,.355);cam.lookAt(.022,.058,0)
 disenos.forEach((_,i)=>{modelo.vestir(i);foto('tazon'+i)})
 })
`},loader:{'.woff2':'dataurl'},bundle:true,write:false,target:'es2021'})
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const p=await browser.newPage({offline:true})
 p.on('pageerror',e=>console.error(e.message))
 await p.addScriptTag({content:bundle.outputFiles[0].text})
 const fotos=await p.evaluate(async()=>{await window.listo;return window.fotos})
 if(Object.keys(fotos).length!==21)throw Error('Faltan fotografías de la cafetera.')
 await writeFile('src/cafe/miniaturas.json',JSON.stringify(fotos)+'\n')
}finally{await browser.close()}
