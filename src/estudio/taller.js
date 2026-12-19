import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {v,PI,tau,azar,cos,sin,curva,Malla} from './malla.js'
import {perfil} from './manifiesto.js'

export const verde=0x20483e,papel=0xf4e6cb,hierro=0x303634,madera=0xba8054,laton=0xc79254,azul=0x538689,arcilla=0xb55236
export function grupo(parent,x=0,y=0,z=0,n=''){
 let g=new T.Group();g.position.set(x,y,z);parent.add(g);g.name=n;return g
}
function pieza(g,c,geo,x,y,z){
 const a=new T.Mesh(geo,c?.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.83}))
 a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;g.add(a);return a
}
export function caja(g,c,x,y,z,w,h,d,r=0){
 return pieza(g,c,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z)
}
export function cil(g,c,x,y,z,r,h,b=r,n=24){return pieza(g,c,new T.CylinderGeometry(r,b,h,n),x,y,z)}
export function bola(g,c,x,y,z,r,h=r,d=r){let a=pieza(g,c,new T.SphereGeometry(1,14,9),x,y,z);a.scale.set(r,h,d);return a}
export function arco(g,c,path,r,n=14){return pieza(g,c,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>v(...p))),n,r,6),0,0,0)}
export function aro(g,c,x,y,z,r,t){let a=pieza(g,c,new T.TorusGeometry(r,t,7,44),x,y,z);a.rotation.x=PI/2;return a}
export function torno(g,c,pts,n=48){
 let a=pieza(g,c,new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n),0,0,0)
 a.material.side=T.DoubleSide;return a
}
// No cruzar las bisagras al combinar las piezas que comparten acabado.
export function soldar(g){
 for(let sub of g.children.filter(o=>o.isGroup&&!o.userData.compartido))soldar(sub)
 const lista=g.children.filter(o=>o.isMesh&&!o.name&&!o.material.map&&!o.material.transparent&&!o.material.vertexColors&&o.material.roughness===.83&&o.material.side===T.FrontSide)
 if(lista.length<2)return
 let piezas=lista.map(o=>{
  o.updateMatrix()
  const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  geo.applyMatrix4(o.matrix);geo.deleteAttribute('uv')
  const a=new Float32Array(geo.attributes.position.count*3)
  for(let i=0;i<a.length;i+=3)o.material.color.toArray(a,i)
  geo.setAttribute('color',new T.BufferAttribute(a,3))
  o.geometry.dispose();o.material.dispose();o.removeFromParent()
  return geo
 })
 pieza(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.83}),mergeGeometries(piezas),0,0,0)
 for(let geo of piezas)geo.dispose()
}
export function recipiente(g,o,f){
 const {ml,tipo}=o
 if(tipo==='juego'){
  for(let j=0;j<9;j++)recipiente(grupo(g,((j%3)-1)*.165,0,(Math.floor(j/3)-1)*.165,'Cacao '+(j+1)),{...o,tipo:'cacao'},f)
  return
 }
 const {r,h,k,pared,interior:i,n,prof}=perfil(tipo==='plato'?'basalto':tipo,ml)
 const dato=f.variante?.color,c=typeof dato==='number'||/^#[0-9a-f]{6}$/i.test(dato)?dato:o.color,b=i*k+pared
 const plato=tipo==='basalto'&&f.plato!==false
 if(plato||tipo==='plato'){
  const a=grupo(g,0,0,f.separar?r*2.35:0,'Plato')
  torno(a,c,[[0,0],[r,0],[1.1*r,.018],[r*1.06,.019],[r*.98,.005],[0,.005]])
  if(f.agua)cil(a,azul,0,.009,0,r,.004)
  if(tipo==='plato')return
 }
 const z=grupo(g,0,plato&&!f.separar?.005:0,0,'Cuerpo')
 let perfilExt=[[b,0],[r,h]]
 if(tipo==='greda')perfilExt=[[b,0],[r*.97,h*.82],[1.055*r,h*.84],[r*1.077,h*.93],[1.065*r,h*.996],[r,h]]
 if(tipo==='cacao')perfilExt=[[b,0],[r*.86,h*.11],[r*.978,h*.42],[r*1.017,h*.71],[r,h]]
 if(tipo==='pliegue')perfilExt=[[b,0],[1.07*r,h*.57],[r,h]]
 if(tipo==='surco')perfilExt=Array.from({length:91},(_,j)=>[b+(r-b)*j/90+.0023*(1-cos(j*tau/5)),j*h/90])
 if(tipo==='patio')perfilExt=[[b,0],[r*.974,h*.88],[r*1.04,h*.9],[r*1.04,h*.97],[r,h]]
 let mat=new T.MeshStandardMaterial({color:c,side:T.DoubleSide,flatShading:tipo==='pliegue',roughness:tipo==='cacao'?.41:.89})
 torno(z,mat,[...perfilExt,[i,h],[i,h-.009],[i*k,pared],[i*k,0],[b,0]],n)
 const fondo=new T.Shape(),agujeros=tipo==='trenza'?0:tipo==='patio'||tipo==='greda'?7:1
 for(let j=0;j<n;j++)fondo[j?'lineTo':'moveTo'](b*sin(tau*j/n),b*cos(tau*j/n))
 for(let j=0;j<agujeros;j++){
  let p=new T.Path(),d=j?i*.47:0
  p.absarc(d*cos(j*PI/3),d*sin(j*PI/3),i*(agujeros===1?.133:.081),0,tau,false);fondo.holes.push(p)
 }
 const base=pieza(z,c,new T.ExtrudeGeometry(fondo,{depth:pared,curveSegments:10,bevelEnabled:true,bevelSegments:1,bevelSize:.00012,bevelThickness:.00008}),0,0,0)
 base.rotation.x=-PI/2
 if(tipo==='basalto'){
  let m=new Malla(1)
  for(let j=0;j<(f.lod?40:580);j++){
   let a=j*2.4,t=azar(33,j),d=b+(r-b)*t
   m.huevo(v(d*cos(a),h*t,d*sin(a)),r*.007,r*.007,r*.007,j%2?0x504f46:0x2d2d26,4)
  }
  m.montar(z,'Grano')
 }
 if(tipo==='trenza'){
  for(let j=0;j<17;j++)aro(z,j%2?0xcf9e64:0xd4ae79,0,h*(j+.5)/17,0,b+(r-b)*j/17,r*.047)
  for(let j=0;j<59;j++){
   let p=Array.from({length:19},(_,l)=>{
    let a=j*tau/59+sin(l*PI/2)*.044,d=b+(r-b)*l/18+r*(.042+cos(l*PI)*.016)
    return [d*cos(a),h*l/18,d*sin(a)]
   })
   arco(z,j%2?0xb6804c:0xe0b87e,p,r*.023,21)
  }
 }
 if(['trenza','patio'].includes(tipo))for(let s of [-1,1])arco(z,c,[[s*.94*r,h*.74,-r*.33],[s*1.13*r,h*1.13,-r*.23],[s*1.13*r,h*1.13,r*.23],[s*.94*r,h*.74,r*.33]],.065*r)
 if(f.lleno&&tipo!=='trenza')tierra(z,i,prof+pared,f)
 if(f.apilar&&tipo==='greda')recipiente(grupo(g,0,.34*h,0),o,{...f,apilar:false})
}
export function tierra(g,r,h,f){
 const c=f.humedad01>.6?0x472d23:0x6d4734
 cil(g,c,0,h-.004,0,r,.008,r*.965,42)
 let m=new Malla(1)
 for(let i=0;i<(f.lod?38:174);i++){
  let a=i*2.4,d=Math.sqrt(azar(1,i))*.94*r,s=r*(.013+.043*azar(4,i))
  m.huevo(v(cos(a)*d,h,sin(a)*d),s,s*.63,s,[c,0x583421,0x885839,0x624330,0x996442,0xe1ceab][i%6],5)
 }
 m.montar(g,'Sustrato')
}
