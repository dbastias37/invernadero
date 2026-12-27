import * as T from 'three'
import {Malla,azar,v} from '../estudio/malla.js'
import {anclar,superficies} from './superficie.js'

// El plano local Y=0 es la epidermis. Las articulaciones, el vientre y
// las puntas de las patas quedan en el semiespacio exterior, incluso al andar.
function anatomia(acaro,hd){
 const cuerpo=new Malla(hd?0:1),patas=hd?[new Malla(),new Malla()]:[cuerpo,cuerpo]
 const color=acaro?0xc44a21:0x94b239,oscuro=acaro?0x702216:0x425622
 const claro=acaro?0xeaa146:0xcad967
 cuerpo.huevo(v(-.23,.79,0),1.07,.69,.79,color,hd?18:8,(q,u,a)=>{
  const k=acaro?1:.95-.24*q.x
  q.z*=k;q.y*=k
  if(!acaro&&q.x<-.23&&q.y>0&&Math.cos(21*q.x)>.85)return 0x839837
  return q.y>.66?claro:color
 })
 cuerpo.huevo(v(.66,.62,0),.52,.49,.5,acaro?color:0x698731,hd?12:7)
 if(!acaro)cuerpo.huevo(v(1.04,.61,0),.31,.31,.38,oscuro,hd?11:6)
 for(const lado of [-1,1]){
  const x=acaro?.82:1.14
  cuerpo.huevo(v(x,.735,lado*.345),.119,.115,.115,0x341508,hd?9:6)
  if(hd)cuerpo.huevo(v(x+.058,.798,lado*.411),.035,.034,.034,0xffefd3,6)
  if(acaro){
   cuerpo.huevo(v(-.27,1.292,lado*.345),.395,.114,.203,0x772e1c,hd?10:6)
   cuerpo.tallo([v(.96,.48,lado*.21),v(1.27,.32,lado*.19),v(1.35,.18,lado*.08)],.09,oscuro,.027,5)
   if(hd)for(let i=0;i<5;i++){
    const u=i*.28-.83
    cuerpo.tallo([v(u,1.18,lado*.38),v(u-.15,1.56,lado*.6)],.017,claro,.004,4)
   }
  }else{
   cuerpo.tallo([v(1.16,.77,lado*.2),v(1.5,1.07,lado*.52),v(1.84,1.14,lado*.74),v(2.04,.92,lado*.89)],.043,oscuro,.015,5)
   cuerpo.tallo([v(-.71,1,lado*.42),v(-1.13,1.41,lado*.58),v(-1.31,1.46,lado*.6)],.108,oscuro,.055,7)
   cuerpo.tallo([v(1,.47,lado*.037),v(.75,.055,lado*.02)],.047,oscuro,.016,5)
  }
  for(let j=0;j<(acaro?4:3);j++){
   const d=(j-(acaro?1.5:1))*(acaro?.64:.89)
   const m=patas[(j+(lado===1?1:0))%2]
   const rodilla=v(d*1.08,.84,lado*1.026)
   const pie=v(d*1.49,.079,lado*(1.39-.24*d*d))
   m.tallo([v(d*.63,.52,lado*.29),v(d*.75,.56,lado*.74),rodilla,pie,
    v(d*1.62,.033,pie.z+lado*.14)],.078,acaro?0xad5627:oscuro,.02,hd?6:5)
   if(hd)m.huevo(rodilla,.081,.077,.077,oscuro,6)
  }
 }
 return hd?[cuerpo,...patas]:[cuerpo]
}

const marco=new T.Matrix4(),obj=new T.Object3D()
function orientar(q){
 return marco.makeBasis(q.x,q.normal,q.z).setPosition(q.centro)
}
function manchas(m,foco,s,R){
 const hongo=foco==='oidio',acaro=foco==='acaros'
 const n=hongo?Math.ceil(28+69*s):Math.ceil(12+22*s)
 for(let j=0;j<n;j++){
  const a=j*2.39996,d=.73*Math.sqrt(R(j))*(hongo?.86+.14*Math.cos(5*a):1)
  const w=hongo?.054+.13*R(500+j):.014+.036*R(500+j)
  const color=hongo?j%3?0xf2efdf:0xd2d5c6:acaro?0xeac254:0xf5dc93
  m.huevo(v(Math.cos(a)*d,w*.16,Math.sin(a)*d),w,w*.149,w*.87,color,7)
 }
 if(acaro&&s>.35)for(let i=0;i<5;i++){
  const a=i*.82,t=.82
  m.tallo([v(t*Math.sin(a),.006,t*Math.cos(a)),v(0,.24,(i-2)*.19),
   v(-t*Math.cos(a),.006,t*Math.sin(a))],.004,0xf4eedc,.002,3)
 }
}
function lote(m,base,n,nombre){
 const molde=m.montar(base)
 molde.removeFromParent()
 const o=new T.InstancedMesh(molde.geometry,molde.material,n)
 o.name=nombre;o.userData.zona='foco';o.frustumCulled=false
 o.castShadow=false;o.receiveShadow=false
 o.instanceMatrix.setUsage(T.DynamicDrawUsage);base.add(o)
 return o
}
// La decoloración se propaga por la lámina, respetando sus recortes.
// Las manchas pequeñas y los organismos se apoyan en el centro de la lesión.
function decolorar(q,foco,s){
 const {obj,banda,matriz,centro,radio}=q
 if(!banda&&!q.sedum)return
 if(banda)banda.ocupada=true
 const {position,color}=obj.geometry.attributes
 const punto=v(),hongo=foco==='oidio'
 const tono=new T.Color(hongo?0xf3f0e5:foco==='pulgon'?0xdac85c:0xe6cc84)
 const densidad=Math.min(1,Math.max(.17,(banda?.n||0)/58))
 const alcance=radio*(2.6+s*densidad*(hongo?13:9))
 const inicio=q.sedum?.ini??banda.b,fin=q.sedum?.fin??inicio+(banda.n+1)*banda.m
 for(let i=inicio;i<fin;i++){
  const d=punto.fromBufferAttribute(position,i).applyMatrix4(matriz).distanceTo(centro)/alcance
  if(d>1.16)continue
  const ruido=Math.sin(i*17.57+q.j)*.13
  const peso=(1-T.MathUtils.smoothstep(d+ruido,.14,1))*(hongo?.87:.52)*(.88+ruido)
  color.setXYZ(i,T.MathUtils.lerp(color.getX(i),tono.r,peso),
   T.MathUtils.lerp(color.getY(i),tono.g,peso),T.MathUtils.lerp(color.getZ(i),tono.b,peso))
 }
 color.needsUpdate=true
}

export const cantidadFocos=intensidad=>1+Math.floor(Math.min(100,Math.max(0,intensidad))*.07)
export function colonia(g,estado,sitios,hd=true){
 const {foco,intensidad,p}=estado
 if(!foco||!sitios.length)return
 const acaro=foco==='acaros',hongo=foco==='oidio',s=T.MathUtils.clamp(intensidad/100,0,1)
 const R=i=>azar(p.semillaVisual,'colonia'+i)
 const base=new T.Group()
 base.name=hongo?'Oídio':'Organismos'
 g.add(base)
 const parches=sitios.slice(0,cantidadFocos(intensidad))
 const factor=.44+.55*s
 for(const q of parches)decolorar(q,foco,s)
 const polvo=new Malla(hd?0:1)
 manchas(polvo,foco,s,R)
 // En la lupa se hornean las señales en una sola malla. En el recorrido
 // se instancian para seguir la interpolación real de la planta.
 let marcas
 if(hd){
  const lotePolvo=new Malla()
  for(const q of parches){
   const M=orientar(q),n=lotePolvo.pos.length/3
   for(let i=0;i<polvo.pos.length;i+=3){
    const a=v().fromArray(polvo.pos,i).multiplyScalar(factor*q.radio).applyMatrix4(M)
    lotePolvo.pos.push(a.x,a.y,a.z)
   }
   lotePolvo.col.push(...polvo.col)
   for(const i of polvo.ind)lotePolvo.ind.push(i+n)
  }
  marcas=lotePolvo.montar(base,'Señales de '+foco)
  marcas.userData.zona='foco'
 }else marcas=lote(polvo,base,parches.length,'Señales de '+foco)

 const primero=parches[0]
 const sitio={centro:primero.centro.clone().addScaledVector(primero.normal,primero.radio*.095),
  normal:primero.normal,ancho:primero.radio*(1.8+factor)}
 const porGrupo=hongo?0:1+Math.floor(s*(acaro?7:5))
 const piezas=hongo?[]:anatomia(acaro,hd).map((m,i)=>lote(m,base,parches.length*porGrupo,
  i?'Patas articuladas':acaro?'Ácaros':'Pulgones'))
 const rutas=parches.map((q,j)=>Array.from({length:porGrupo},(_,i)=>{
  const k=j*10+i,a=R(167+j)*6.28+i*2.39996+.12*R(k+460)
  const d=[0,.41,.46,.52,.53,.61,.66,.7][i]+.036*R(k+510)
  return {x:Math.cos(a)*d,z:Math.sin(a)*d,fase:R(k+21)*6.28,vel:.38+R(k+33)*.62,
   tam:(acaro?.081:.105)*(.77+.22*R(k+96))}
 }))
 function animar(t,mover=false){
  let n=0
  for(const [j,q] of parches.entries()){
   if(mover)anclar(q,true)
   const M=orientar(q)
   if(!hd){
    obj.position.setScalar(0);obj.rotation.set(0,0,0);obj.scale.setScalar(factor*q.radio)
    obj.updateMatrix();marcas.setMatrixAt(j,obj.matrix.premultiply(M))
   }
   for(const r of rutas[j]){
    const a=t*r.vel+r.fase,paso=Math.sin(12*a)
    obj.scale.setScalar(q.radio*r.tam)
    obj.position.set(r.x+.038*Math.cos(a),.002,r.z+.038*Math.sin(a)).multiplyScalar(q.radio)
    for(let i=0;i<piezas.length;i++){
     obj.rotation.y=-a-Math.PI*.5+(i===0?0:i===1?1:-1)*paso*.138
     obj.updateMatrix();piezas[i].setMatrixAt(n,obj.matrix.premultiply(M))
    }
    n++
   }
  }
  for(const o of piezas)o.instanceMatrix.needsUpdate=true
  if(!hd)marcas.instanceMatrix.needsUpdate=true
 }
 animar(0,!hd)
 return {sitio,base,parches,animar:hongo&&hd?undefined:animar}
}

export function coloniaEnPlanta(raiz,p,foco,intensidad,organo){
 if(!foco||!intensidad)return
 const sitios=superficies(raiz,foco!=='oidio',organo?32:cantidadFocos(intensidad),true)
 if(organo)sitios.sort((a,b)=>Number(b.organo===organo)-Number(a.organo===organo))
 const plaga=colonia(raiz,{p,foco,intensidad},sitios,false)
 if(!plaga)return
 plaga.base.traverse(o=>{o.raycast=()=>{}})
 return plaga
}
