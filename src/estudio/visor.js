import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {crearEstudio,manifiesto,fichas,medir} from './index.js'
import {porSku,perfil} from './manifiesto.js'
import {limitesVisibles,limpiar,v,PI,tau,cos,sin} from './malla.js'
import {caja,grupo,recipiente,tierra,soldar} from './taller.js'
import {planta} from './botanica.js'
import {objeto} from './objetos.js'
export const arte=crearEstudio({THREE:T})
export const macetas=['greda.3000ml','basalto.3000ml','patio.35000ml','patio.20000ml','pliegue.700ml','surco.3000ml','patio.20000ml'].map(s=>'macetero.'+s)
export const opciones=manifiesto.filter(o=>o.revision!=='sin modelo')
export const real=(n)=>n<.01?+(n*1000).toFixed(2)+' mm':n<1?+(n*100).toFixed(1)+' cm':+n.toFixed(2)+' m'
export function ficha(sku,opts={}){
 const o=porSku.get(sku),e=fichas.find(e=>e.id===o.especie)
 const f={sku,id:'muestra-07',semillaVisual:74129,contexto:'estudio',pose:7,...opts}
 if(o.familia==='Botánica'&&!f.corte&&!f.cepellon){
  if(f.pose<2.85)f.corte=true
  else if(!f.maceta)f.maceta=f.pose<4?'macetero.greda.350ml':macetas[e.i]
 }
 return f
}
export async function uso(f){
 const o=porSku.get(f.sku),s=o.sku
 const foto={...f,lleno:true,humedad01:.7,llenado01:.56,abertura:1,intensidad:1,lod:1}
 if(o.familia==='Botánica'){
  foto.corte=false;foto.pose=6.95;foto.maceta=macetas[fichas.find(e=>e.id===o.especie).i]
 }
 if(o.familia==='Semillas')foto.abertura=.71
 const vista=await arte.instanciar(foto)
 const g=vista.raiz
 if(o.familia==='Maceteros'&&!['plato','juego'].includes(o.tipo)){
  const {h}=perfil(o.tipo,o.ml)
  const e=fichas[o.tipo==='pliegue'?4:o.tipo==='patio'?3:o.tipo==='trenza'?5:o.ml<1000?0:1]
  if(o.tipo==='trenza'){
   const k=porSku.get('macetero.greda.'+(o.ml===1000?350:o.ml===3000?1000:3000)+'ml')
   recipiente(grupo(g,0,h-perfil(k.tipo,k.ml).h),k,{lleno:true})
  }
  planta(grupo(g,0,h-.009+(o.tipo==='basalto'?.005:0)),e,{...foto,pose:o.ml<1000&&e.i!==4?3.94:6.94})
 }else if(o.familia==='Sobres'){
  let e=fichas.find(e=>e.id===o.especie)
  planta(grupo(g,.096,.047,.019),e,{...foto,pose:3.19})
  await objeto(grupo(g,.096,0,.019),porSku.get('cepellon.50ml'),foto)
 }else if(s==='cata.caja'){
  await objeto(grupo(g,-.035,.018),porSku.get('regadera.4000ml'),foto)
  for(let e of fichas.slice(0,6))await objeto(grupo(g,(e.i-2.5)*.092,.25,.119),porSku.get('semilla.'+e.id+'.temporada'),{...foto,abertura:0})
 }else if(s==='bandeja.12'||o.w){
  const n=o.w?o.w*o.d:12
  for(let i=0;i<n;i++){
   let a=o.w?o.d:4,d=o.w?.4:.089
   planta(grupo(g,(i%a-(a-1)/2)*d,o.w?.251:.083,(Math.floor(i/a)-(n/a-1)/2)*d),fichas[i%6],{...foto,pose:o.w?4.74:2.95,lod:2})
  }
 }
 if(['Herramientas','Cuidados','Luz'].includes(o.familia)&&s!=='herramienta.lupa'){
  const r=o.familia==='Luz'?.13:.061,x=o.medidas[0]*.57+r
  const base=grupo(g,x,0,-.034)
  const mac=porSku.get('macetero.greda.350ml')
  recipiente(base,mac,{lleno:true,lod:1})
  planta(grupo(base,0,perfil('greda',350).h-.01),fichas[0],{pose:3.87,lod:1,semillaVisual:45})
 }
 if(s==='mueble.meson'||s==='mueble.repisa'){
  for(let i=0;i<3;i++){
   const p=grupo(g,s==='mueble.meson'?0:(i-1)*.51,s==='mueble.meson'?.85:.72,s==='mueble.meson'?(i-1)*.31:0)
   recipiente(p,porSku.get('macetero.greda.1000ml'),{lleno:true})
   planta(grupo(p,0,perfil('greda',1000).h-.009),fichas[[0,1,5][i]],{pose:6.74,lod:1})
  }
 }
 return vista
}

export function visor(canvas,interactivo=true){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.000001,50)
 const render=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
 render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap
 const orbit=interactivo?new OrbitControls(cam,canvas):null
 if(orbit){orbit.minZoom=.14;orbit.maxZoom=96;orbit.screenSpacePanning=true}
 const hemi=new T.HemisphereLight(0xfffdf2,0xe6c7ac,1.69)
 const key=new T.DirectionalLight(0xffefce,2.14),fill=new T.DirectionalLight(0xfff9e5,1.07)
 key.castShadow=true;key.shadow.mapSize.setScalar(interactivo?1536:512)
 key.shadow.bias=-.00042;fill.position.set(3,4,-6)
 const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShadowMaterial({opacity:.19,color:0x3b291c}))
 shadow.receiveShadow=true;shadow.rotation.x=-PI/2
 scene.add(hemi,key,fill,key.target,shadow)
 let tam=.2,centro=v(),az=.52,el=.36,modelo,local,suelo=0,ancho=1,alto=1
 function direccion(a=az,b=el){
  az=a;el=b;cam.zoom=1
  cam.position.copy(centro).addScaledVector(v(sin(a)*cos(b),sin(b),cos(a)*cos(b)),tam*3)
  cam.lookAt(centro);cam.updateProjectionMatrix()
  if(orbit){orbit.target.copy(centro);orbit.update()}
 }
 function marco(){
  const ratio=ancho/alto,H=tam*1.32/Math.min(1,ratio)
  Object.assign(cam,{top:H/2,bottom:-H/2,right:H*ratio/2,left:-H*ratio/2,near:tam*.001,far:tam*14})
  cam.updateProjectionMatrix()
 }
 function ajustar(w,h){
  ancho=w;alto=h;render.setSize(w,h,false);marco()
 }
 function montar(g,a=.47,b=.39,reencuadrar=true,escala=1){
  modelo?.removeFromParent();modelo=g;scene.add(g)
  const limites=limitesVisibles(g)
  if(limites.isEmpty())return
  if(reencuadrar){
   centro=limites.getCenter(v())
   tam=Math.max(...limites.getSize(v()).toArray(),.00015)*escala
   marco();direccion(a,b)
  }
  suelo=limites.min.y
  shadow.position.set(centro.x,suelo-tam*.003,centro.z)
  shadow.scale.setScalar(tam*12)
  key.target.position.copy(centro)
  key.position.copy(centro).addScaledVector(v(-2.8,4.2,2.5),tam)
  let k=key.shadow.camera
  Object.assign(k,{left:-tam,right:tam,top:tam,bottom:-tam,near:tam,far:tam*11})
  k.updateProjectionMatrix();key.shadow.normalBias=tam*.001
 }
 function luz(noche){
  hemi.color.set(noche?0x8ba4ce:0xfffdf2);hemi.intensity=noche?.86:1.69
  key.color.set(noche?0xfbb166:0xffefce);key.intensity=noche?1.89:2.14
  fill.color.set(noche?0x80a9ef:0xfff9e5)
 }
 function dibujar(){
  orbit?.update()
  shadow.visible=cam.position.y>suelo&&!local?.visible
  render.render(scene,cam)
 }
 function enfocar(pt,w){
  const punto=v(...pt)
  if(orbit){cam.position.add(punto.clone().sub(orbit.target));orbit.target.copy(punto)}
  else {cam.position.add(punto.clone().sub(centro));cam.lookAt(punto)}
  cam.zoom=Math.max(.1,Math.min(90,(cam.top-cam.bottom)/w));cam.updateProjectionMatrix()
 }
 async function entorno(visible){
  if(!local&&visible){
   const {makeBuilding}=await import('../building.js')
   local=grupo(scene);makeBuilding(local)
   const {objects}=await import('../objects.js')
   objects(local)
  }
  if(local){
   local.visible=visible
   const escala=tam/.36
   local.scale.setScalar(escala)
   local.position.set(centro.x-13*escala,suelo-.85*escala,centro.z-5*escala)
   cam.far=visible?tam*94:tam*14;cam.updateProjectionMatrix()
  }
 }
 return {render,cam,orbit,scene,ajustar,montar,dibujar,direccion,enfocar,luz,entorno,
  get escala(){return (cam.top-cam.bottom)/cam.zoom/alto},
  get tam(){return tam},
  destruir(){orbit?.dispose();key.shadow.dispose();shadow.geometry.dispose();shadow.material.dispose();render.dispose()}}
}
export function fotografia(){
 const canvas=document.createElement('canvas'),v=visor(canvas,false)
 return async function foto(f,usoReal=true,n=256,az=.49,el=.39){
  const a=usoReal?await uso(f):await arte.instanciar(f)
  try{
   const m=a.medir()
   if(!m.triangulos||!m.medidas.every(Number.isFinite))throw Error('Modelo vacío '+f.sku)
   v.ajustar(n,n)
   const sku=f.sku,plano=/^(semilla|libro|cartel|patrocinio|decoracion|foto|plantilla|telefono|cata.nota)/.test(sku)
   v.montar(a.raiz,plano?.18:az,plano?.14:el)
   v.scene.background=new T.Color(usoReal?0xe4dcc6:0xf2eddf)
   v.luz(f.noche)
   if(f.macro){
    const o=a.raiz.userData.organos[f.macro]
    if(o)v.enfocar(o.foco??o.nudo,f.ancho??o.longitud*1.68)
   }
   v.dibujar()
   const img=canvas.toDataURL('image/webp',.83)
   return {img,m,recursos:{...v.render.info.memory}}
  }finally{a.destruir()}
 }
}
