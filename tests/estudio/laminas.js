import {chromium} from 'playwright'
import {build} from 'esbuild'
import {writeFile,readFile,mkdir} from 'node:fs/promises'
const ruta='assets/estudio/'
const b=await build({stdin:{contents:`import {fotografia,ficha,opciones} from './src/estudio/visor.js'
import {sintomas,fichas} from './src/estudio/fichas.js'
window.banco={foto:fotografia(),ficha,opciones,sintomas,fichas}`,resolveDir:process.cwd()},bundle:true,write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const tab=await browser.newPage()
 tab.on('pageerror',e=>console.log(e))
 tab.on('console',e=>{if(e.type()==='error')console.log(e.text())})
 await tab.addScriptTag({content:b.outputFiles[0].text})
 let lista=await tab.evaluate(()=>banco.opciones)
 let datos={},medidas={},vueltas={},revisiones={}
 const save=async(name,obj)=>writeFile(ruta+name+'.json',JSON.stringify(obj))
 if(!process.argv.includes('--solo-plantas')){
 const serie=process.argv.find(a=>a.startsWith('--prefijos='))?.slice(11)?.split(',')
 if(serie){
  datos=JSON.parse(await readFile(ruta+'fotos.json'))
  medidas=JSON.parse(await readFile(ruta+'medidas.json'))
  lista=lista.filter(o=>serie.some(p=>o.sku.startsWith(p)))
  if(!process.argv.includes('--solo-fotos')||!lista.length)throw Error('Indicar --solo-fotos y prefijos válidos')
 }
 for(let [j,o] of lista.entries()){
  let {img,m,recursos}=await tab.evaluate(async sku=>{
   let {foto,ficha}=banco
   let ref=ficha(sku),a=await foto(ref,false,150),b=await foto(ref,true,272)
   return {img:b.img,m:a.m,recursos:b.recursos}
  },o.sku)
  datos[o.sku]=img;medidas[o.sku]=m
  if(m.triangulos>o.presupuestoTriangulos)console.log('Revisar',o.sku,m.triangulos)
  if(j%10===0)console.log(j,o.sku,recursos)
 }
 await save('fotos',datos);await save('medidas',medidas)
 }
 if(!process.argv.includes('--solo-fotos'))for(let o of lista.filter(o=>o.familia==='Botánica')){
  console.log('Revisión',o.sku)
  const {giros,casos}=await tab.evaluate(async sku=>{
   const {foto,ficha,sintomas,fichas}=banco,giros=[],casos=[]
   const i=fichas.findIndex(e=>sku==='planta.'+e.id)
   for(let pose of [0,1,2,3,4,5,6,7,8]){
    let fila=[]
    for(let [az,el] of [[0,.17],[Math.PI*.5,.25],[Math.PI,.14],[Math.PI*1.5,.33],[.36,1.56],[.24,-1.55]]){
     const f=ficha(sku,{pose,corte:pose<4||i===2&&pose>=6,lod:pose===7?0:1})
     fila.push((await foto(f,false,138,az,el)).img)
    }
    giros.push(fila)
   }
   for(let tipo of sintomas){
    let fila=[]
    for(let j of [0,1,2]){
     const organo=tipo==='hipoxia'?'raiz':['falta_luz','maleza'].includes(tipo)?null:tipo==='hierro_inaccesible'?['h11','h6','h4','h7','h18','h10'][i]:'h0'
     const s={tipo,organo,severidad01:j===0?.26:.95,activo:j!==2,semilla:187}
     let f=ficha(sku,{pose:6.25,corte:tipo==='hipoxia',sintomas:[s],aislarOrgano:organo,macro:tipo==='hipoxia'?organo:null,ancho:.18,girar:tipo==='pulgon'?organo:null})
     fila.push((await foto(f,false,164,.39,.91)).img)
    }
    casos.push(fila)
   }
   return {giros,casos}
  },o.sku)
  vueltas[o.sku]=giros;revisiones[o.sku]=casos
 }
 if(!process.argv.includes('--solo-fotos')){
  await save('vueltas',vueltas);await save('sanidad',revisiones)
 }
}finally{await browser.close()}
