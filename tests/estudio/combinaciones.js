import {build} from 'esbuild'
import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
 import {visor,fotografia,ficha,opciones} from './src/estudio/visor.js'
 import {fichas} from './src/estudio/fichas.js'
 import {clips,montarClip,anguloClip} from './src/estudio/gestos.js'
 import {Color} from 'three'
 window.combinar=async()=>{
  const foto=fotografia(),plantas={},gestos={}
  for(let o of opciones.filter(o=>o.familia==='Maceteros'&&!['plato','juego'].includes(o.tipo))){
   plantas[o.sku]=[]
   for(let e of fichas){
    let {img}=await foto(ficha('planta.'+e.id,{pose:5,maceta:o.sku,lod:1}),false,152)
    plantas[o.sku].push(img)
   }
  }
  const canvas=document.createElement('canvas'),v=visor(canvas,false)
  v.ajustar(174,174);v.scene.background=new Color(0xeee9d8)
  for(let clip of clips){
   let muestras=[]
   for(let s of [.86,1.14]){
    let a=await montarClip(clip,s,{especie:fichas[0].id})
    for(let t of [.12,.58,.91]){
     await a.mostrar(t);v.montar(a.raiz,...anguloClip(clip));v.dibujar()
     muestras.push(canvas.toDataURL('image/webp',.83))
    }
    a.destruir()
   }
   gestos[clip.id]=muestras
  }
  return {plantas,gestos}
 }`},write:false,bundle:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--enable-unsafe-swiftshader']})
try{
 const pagina=await browser.newPage()
 await pagina.addScriptTag({content:outputFiles[0].text})
 let json=await pagina.evaluate(()=>window.combinar())
 await writeFile('assets/estudio/combinaciones.json',JSON.stringify(json))
}finally{await browser.close()}
