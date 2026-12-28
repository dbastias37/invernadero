// BROWSER=/ruta/chromium node scripts/miniaturas-bonsai.js
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const code=(await build({stdin:{contents:`
import {catalogoBonsai} from './src/bonsai/catalogo.js'
import {muestraBonsai} from './src/bonsai/modelos.js'
import {destroy} from './src/bonsai/stage.js'
import * as T from 'three'
const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
r.setSize(320,180)
const scene=new T.Scene(),dir=new T.DirectionalLight(0xfff6ed,2.84)
dir.position.set(-3,6,2);scene.add(dir,new T.HemisphereLight(0xffffff,0xffe0d4,1.94))
window.fotos={}
for(const q of catalogoBonsai){
 let g=muestraBonsai(q);scene.add(g)
 const c=new T.OrthographicCamera(-1,1,1,-1,.001,10)
 const box=new T.Box3().setFromObject(g),o=box.getCenter(new T.Vector3())
 c.position.copy(o).add(new T.Vector3(q.joven!==undefined?.14:-.35,q.joven!==undefined?.16:.4,1))
 c.lookAt(o);c.updateMatrixWorld(true)
 let b=new T.Box3()
 g.traverse(m=>{if(m.isMesh){const p=m.geometry.attributes.position
 for(let i=0;i<p.count;i++)b.expandByPoint(new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).applyMatrix4(c.matrixWorldInverse))}})
 let H=Math.max(b.max.y-b.min.y,(b.max.x-b.min.x)*9/16)*.55,a=b.getCenter(new T.Vector3())
 Object.assign(c,{left:a.x-H*16/9,right:a.x+H*16/9,bottom:a.y-H,top:a.y+H})
 c.updateProjectionMatrix();r.render(scene,c)
 fotos[q.id]=r.domElement.toDataURL('image/webp',.88).split(',')[1];destroy(g)
}
`,resolveDir:process.cwd()},write:false,bundle:true})).outputFiles[0].text
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage();p.on('pageerror',e=>console.error(e))
 await p.addScriptTag({content:code})
 const f=await p.evaluate(()=>fotos)
 if(Object.keys(f).length!==48)throw Error('Catálogo de bonsáis incompleto')
 writeFileSync('src/bonsai/miniaturas.json',JSON.stringify(f))
}finally{await browser.close()}
