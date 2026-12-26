import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {mapa,azar,ruido} from '../materiales/mapas.js'
import {caja,grupo,arco,cil,soldar} from '../estudio/taller.js'

import {vaso} from '../aereas/modelos.js'
import {macetas as aereas} from '../aereas/catalogo.js'
import {macetas,paneles} from './catalogo.js'
import {espesor,enganche,basePanel,fondoMaceta,sitio,trama} from './trama.js'

const mapas=new Map()
function acabado(tipo){
 if(mapas.has(tipo))return mapas.get(tipo)
 const w=512,h=256,data=new Uint8Array(w*h*4),r=azar(1832),onda=ruido(6,7,r),grano=ruido(19,108,r)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,t=y/h,k=(x+y*w)*4,n=onda(u,t),g=grano(u,t)
  let valor=242+10*r()
  if(tipo==='veta'){
   const f=t+.029*n+.009*Math.sin(12.57*u)
   valor=233+12*g+14*n-21*Math.pow(.5+.5*Math.sin(f*273+g),6)+11*r()
  }else if(tipo==='trenza'){
   const i=u*26,j=t*16,a=(Math.floor(i)+Math.floor(j))%2?i:j
   valor=156+85*Math.pow(Math.abs(Math.sin(Math.PI*a)),.22)+11*r()
  }else if(tipo==='piedra')valor=222+11*n+25*r()-(r()<.025?70:0)
  else if(tipo==='barro')valor=230+11*g+14*r()
  data[k]=data[k+1]=data[k+2]=Math.min(255,valor);data[k+3]=255
 }
 const t=mapa('Jardineras · '+tipo,data,w,h)
 mapas.set(tipo,t)
 return t
}
// Conservar las UV en las uniones. Cada acabado ocupa una sola llamada.
function taller(g,color,tipo,brillo=.78,perfil){
 const t=acabado(tipo),mat=new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:tipo==='trenza'?.0035:.0009,
  roughness:brillo,metalness:tipo==='metal'?.36:0,vertexColors:true})
 const r=azar(color),base=new T.Color(color),piezas=[]
 function tabla(x,y,z,w,h,d,a=0,bisel=0,luz=1){
  const pieza=caja(g,mat,x,y,z,w,h,d,bisel)
  pieza.rotation.z=a;pieza.updateMatrix();pieza.removeFromParent()
  const geo=pieza.geometry.index?pieza.geometry.toNonIndexed():pieza.geometry
  if(geo!==pieza.geometry)pieza.geometry.dispose()
  const uv=geo.attributes.uv,tono=base.clone().multiplyScalar(luz*(.91+r()*.16)),c=new Float32Array(uv.count*3)
  const fase=r()
  for(let j=0;j<uv.count;j++){
   tono.toArray(c,j*3)
   if(tipo==='veta')uv.setXY(j,uv.getX(j)*Math.max(.18,w*1.5),uv.getY(j)*Math.max(.14,h*2)+fase)
  }
  geo.setAttribute('color',new T.BufferAttribute(c,3))
  geo.applyMatrix4(pieza.matrix)
  if(perfil){
   const pos=geo.attributes.position
   for(let j=0;j<pos.count;j++){
    const t=Math.max(0,Math.min(1,1-pos.getY(j)/perfil))
    const x=pos.getX(j),z=pos.getZ(j)
    // La boca mantiene el volumen interior de las tres plazas.
    pos.setXYZ(j,x*(1+.034*(1-t)),pos.getY(j),z*(1+.143*(1-t)))
   }
   geo.computeVertexNormals()
  }
  piezas.push(geo)
 }
 function terminar(){
  const m=new T.Mesh(mergeGeometries(piezas),mat)
  m.receiveShadow=m.castShadow=true
  g.add(m)
  for(const geo of piezas)geo.dispose()
 }
 return {tabla,terminar}
}
function tiesto(g,m){
 const {forma:f,n,h,i}=m,y=fondoMaceta(m),madera=i<5
 const tipo=madera?'veta':f==='cesto'?'trenza':i<9?'piedra':i>=13&&i<16?'barro':i===19?'metal':'satin'
 const {tabla,terminar}=taller(g,m.color,tipo,i===18?.27:tipo==='satin'?.41:.81,f==='labio'||f==='cesto'?h:0)
 const lateral=(x,y,z,w,h,d,r,l)=>tabla(x,y,z,w,h,d,0,r,l)
 const alto=h-y,mitad=y+alto/2
 lateral(0,y-.012,0,.935,.024,.348,.006,.77)
 if(f==='pie')lateral(0,.014,0,.823,.028,.263,.004,.49)
 const adorno=grupo(g)
 for(const s of [-1,1]){
  const z=s*.163
  // La cara interior cierra los intersticios entre listones de madera.
  if(madera)lateral(0,mitad,s*.151,.90,alto-.007,.004,0,.57)
  if(f==='duelas'){
   for(let j=0;j<n;j++)lateral(.944*((j+.5)/n-.5),mitad,z,.944/n-.002,alto,.026,.002)
  }else if(madera){
   for(let j=0;j<n;j++)lateral(0,y+(j+.5)*alto/n,z,.945,alto/n-.0025,.026,.002)
  }else lateral(0,mitad,z,.944,alto,.028,.006)
  lateral(s*.46,mitad,0,.026,alto,.316,.004)
  for(const lado of [-1,1]){
   const x=lado*.425
   if(f==='patas'||f==='esquina')tabla(x,h/2,z,.063,h,.055,0,.004,.93)
   else if(f!=='pie')lateral(x,.008,s*.122,.052,.016,.043,.003,.54)
   if(madera)for(let j=0;j<(f==='duelas'?2:n);j++)
    cil(adorno,0x76523a,x,y+(j+.5)*alto/(f==='duelas'?2:n),s*(f==='patas'||f==='esquina'?.192:.177),.005,.004,.005,8).rotation.x=Math.PI/2
  }
  if(f==='estrias'||f==='labio')for(let k=0;k<n;k++)lateral(.88*((k+.5)/n-.5),mitad,z*1.085,.012,alto*.81,.009,.003,.94)
  if(f==='canal')for(let k=1;k<=n;k++)lateral(0,y+k*alto/(n+1),z*1.09,.936,.012,.009,.003,.73)
  if(f==='cesto'||f==='labio'||f==='duelas')lateral(0,y+.014,z*1.09,.957,.026,.017,.005,.8)
  const labio=f==='labio'?.029:madera?.022:.014
  lateral(0,h-labio/2,s*.167,.972,labio,.042,.005,1.1)
  lateral(s*.467,h-labio/2,0,.038,labio,.303,.005,1.09)
 }
 terminar();soldar(adorno)
}
function celosia(g,f,p){
 const b=basePanel(f),red=trama(p),metal=[13,14].includes(p.i)
 const {tabla,terminar}=taller(g,p.color,metal?'metal':'veta',metal?.41:.78)
 for(const {a,b,w,z,marco} of red.lineas){
  const largo=a.distanceTo(b)+.002
  tabla((a.x+b.x)/2,(a.y+b.y)/2,z,largo,w,espesor(marco),Math.atan2(b.y-a.y,b.x-a.x),0,marco?1.08:1)
 }
 const pernos=grupo(g)
 for(const s of [-1,1]){
  const x=s*.44
  tabla(x,-b.y/2+.006,0,b.y+.014,.043,.042,Math.PI/2,.002)
  if(f.maceta==null){
   tabla(x,-b.y+.016,-b.z,.065,.032,.43,0,.005)
   caja(pernos,p.color,x,-b.y+.098,.091,.035,.028,.225,.002).rotation.x=.72
  }else for(const a of [.045,.174]){
   caja(pernos,0x514535,x,-a,0,.052,.03,.059,.004)
   cil(pernos,0xbf9050,x,-a,-.03,.006,.006).rotation.x=Math.PI/2
  }
  if(p.remate==='libre')tabla(x,p.alto+.012,0,.046,.042,.045,0,.003,.75)
  for(const a of [.014,red.cima((s+1)/2)-.012])cil(pernos,0xbf9050,x,a,.0225,.006,.004,.006,10).rotation.x=Math.PI/2
 }
 terminar();soldar(pernos)
}
function suspension(g,f,j){
 const a=aereas[f.vasos[j-3]]
 vaso(g,a)
 const {x,y}=enganche(f,j)
 arco(g,0x8b632f,[[x,y-.018,-.19],[x,y+.029,-.166],[x,y+.006,-.122],[x,y-.02,-.05],[x,y-.052,-.046]],.005)
 for(let i=0;i<3;i++){
  const u=i*2*Math.PI/3+.52
  arco(g,0xcab490,[[x,y-.045,-.048],[a.r*Math.cos(u),a.h,.99*a.r*Math.sin(u)]],.003,3)
 }
 soldar(g)
}
export function modelo(f){
 const g=new T.Group(),m=macetas[f.maceta],p=paneles[f.panel]
 const base=grupo(g),panel=grupo(g),slots=[]
 let fondo
 if(m){
  tiesto(base,m)
  fondo=caja(base,new T.Color(m.color).multiplyScalar(.44),0,fondoMaceta(m)+.0006,0,.901,.002,.306)
  fondo.name='Fondo de la jardinera'
 }
 if(p){panel.position.copy(basePanel(f));celosia(panel,f,p)}
 for(let j=0;j<5;j++){
  if(j<3?!m:f.vasos?.[j-3]==null)continue
  const s=sitio(f,j)
  const slot=slots[j]=grupo(g,s.x,s.y,s.z)
  if(j>=3)suspension(slot,f,j)
 }
 return {g,base,panel,slots,fondo}
}
