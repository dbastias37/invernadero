// Las tarjetas de Casa&Jardín usan las mismas mallas que se instalan.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
const bundle=await build({stdin:{resolveDir:process.cwd(),contents:`
 import * as T from 'three'
 import {maquina} from './src/riego/modelos.js'
 import {kits} from './src/riego/motor.js'
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
 renderer.setSize(256,256);renderer.toneMapping=T.ACESFilmicToneMapping
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.01,12)
 const key=new T.DirectionalLight(0xfff2dc,2.6),rim=new T.DirectionalLight(0xedffff,2)
 key.position.set(-1,1.5,1);rim.position.set(1,1,-1)
 scene.add(key,rim,new T.HemisphereLight(0xffffff,0xddd4ba,1.6))
 window.miniaturas={}
 for(const {nivel,sku} of kits){
  const {raiz}=maquina(scene,nivel),y=nivel===2?.425:.535
  const d=[2.19,2.74,2.48][nivel-1]
  cam.position.set(d*.33,d*.298+y,d*.9);cam.lookAt(0,y,0)
  renderer.render(scene,cam)
  window.miniaturas[sku]=renderer.domElement.toDataURL('image/webp',.91).split(',')[1]
  raiz.removeFromParent()
 }
`},bundle:true,write:false,target:'es2021'})
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const p=await b.newPage({offline:true})
 await p.addScriptTag({content:bundle.outputFiles[0].text})
 const fotos=await p.evaluate(()=>window.miniaturas)
 if(!fotos||Object.keys(fotos).length!==3)throw Error('Faltan fotografías de riego.')
 await writeFile('src/riego/miniaturas.json',JSON.stringify(fotos)+'\n')
}finally{await b.close()}
