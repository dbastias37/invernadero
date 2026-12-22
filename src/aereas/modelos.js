import {borde,fondo,pie,boca,radioInterior,radioTierra} from './interior.js'
import * as T from 'three'
import {grupo,caja,cil,bola,arco,aro,torno,soldar} from '../estudio/taller.js'
import {Malla,v,polar,y,offset,tinta} from '../estudio/malla.js'
import {macetas,cuerdas,centros,diametros} from './catalogo.js'
import {follaje} from './follaje.js'
import {mano20} from '../qx/manos.js'
import {anillas} from '../agarres.js'
const {PI,sin,cos}=Math,tau=2*PI
const acabados=[0xc19047,0xa8b6b5,0xbb704b,0x875531,0xddad75,0x394241]
const mapas=new Map()
function textura(t){
 if(mapas.has(t))return mapas.get(t)
 const c=document.createElement('canvas');c.width=c.height=256
 const ctx=c.getContext('2d'),im=ctx.createImageData(256,256)
 const paso=[1,16,8,12,1][t]
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
  const n=4*(i+j*256),x=i/paso,z=j/paso
  const ruido=(sin(i*34.75+j*13.77)*125.76)%1
  const urdimbre=(Math.floor(x)+Math.floor(z))%2
  const surco=Math.sin(PI*(urdimbre?x:z))**2
  const valor=t===0?241+ruido*13:t===4?242+9*cos(j*PI/8):182+surco*64+ruido*(t===1?23:11)+10*sin((x+z)*19)
  im.data.set([valor,valor,valor,255],n)
 }
 ctx.putImageData(im,0,0)
 const map=new T.CanvasTexture(c)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(5,2);map.colorSpace=T.SRGBColorSpace
 map.userData.compartido=true;map.anisotropy=4;mapas.set(t,map);return map
}
function abeja(g,a,r,h){
 const f=grupo(g,sin(a)*r,h,cos(a)*r);f.rotation.y=a;f.rotation.z=.45
 bola(f,0x49301c,0,0,0,.015,.008,.008)
 for(const x of [-.006,.003])bola(f,0xffc74e,x,0,0,.003,.0084,.0085)
 for(const s of [-1,1])bola(f,0xfff6dc,.001,.009*s,.005,.009,.006,.003).rotation.z=.7*s
}
export function vaso(g,p){
 const {r,h,t,j}=p
 const mapa=textura(t),color=j===7?[0xe6aa31,0xce8d2e,0xe3a542,0xf5c35a,0xe29b22][t]:p.color
 const mat=new T.MeshStandardMaterial({color,map:mapa,bumpMap:mapa,bumpScale:t===4?.0003:.0023,roughness:[.31,.94,.92,.87,.56][t]})
 const perfil=[[0,.001],[r*.47,.001]]
 const n=j===7?56:24
 for(let i=0;i<=n;i++){
  const u=i/n,barriga=Math.sin(PI*u)
  const w=[.59+.41*u+.145*barriga,.55+.45*u**1.6,.52+.46*Math.sqrt(barriga)+.31*u,
   .76+.24*u,.7+.3*u,.55+.45*u+.21*barriga,.51+.42*u+.26*barriga,
   .54+.36*u+.24*barriga-.044*cos(14*PI*u),.75+.25*u][j]
  const altura=.004+(h-.008)*u
  const exterior=r*(w+(t-2)*.012*barriga)
  perfil.push([Math.max(exterior,radioInterior(r,h,altura)+.003),altura])
 }
 perfil.push([r,.002+h],[r-.008,h+.002],[boca(r),borde(h)],[pie(r),fondo],[0,fondo])
 torno(g,mat,perfil,j===3?12:48)
 aro(g,color,0,h-.005,0,r,.005)
 aro(g,t===0?0xbf864b:color,0,.007,0,.57*r,.004)
 if(t===1||t===3)for(let i=0;i<3;i++)aro(g,i%2?0xcead80:color,0,h-.012-i*.005,0,r-.003,.0032)
 if(j===3)for(let i=0;i<12;i++){
  const a=i*PI/6
  arco(g,color,[[.77*r*cos(a),.011,.77*r*sin(a)],[r*cos(a),h-.011,r*sin(a)]],.0035,3)
 }
 if(j===7)for(let i=0;i<5;i++)abeja(g,1.26*i-.54,r*1.09,h*(.43+.18*sin(i*4)))
 soldar(g)
}
export function anillo(g,q,x,y,z,plegado=false){
 const col=acabados[q.m],R=diametros[q.d]/200,a=q.a
 const metal=new T.MeshStandardMaterial({color:col,metalness:[0,1,2,5].includes(q.m)?.45:.02,roughness:.39})
 const puntos=[],lados=({2:4,3:3,4:6,7:8})[a]||44
 for(let j=0;j<=lados;j++){
  const u=tau*j/lados+(a===2?PI/4:0),r=R*(a===6?1-.32*cos(u):a===8?1+.09*cos(12*u):1)
  puntos.push(v(x+r*sin(u),y+r*cos(u)*([1,9].includes(a)?1.42:1),z))
 }
 const camino=new T.CurvePath()
 for(let j=1;j<puntos.length;j++)camino.add(new T.LineCurve3(puntos[j-1],puntos[j]))
 g.add(new T.Mesh(new T.TubeGeometry(camino,2*lados,.0047,7,true),metal))
 if(a===5||a===9)aro(g,col,x,y-(a===9&&!plegado?1.9*R:0),z,R*.7,.0037).rotation.x=plegado?1.54:a===9?.88:0
}
export function soporte(g,q,p,alto=.76){
 const c=cuerdas[q.c],b=q.b,{r,h,pared}=p,m=new Malla(0)
 const z=pared?-r-.018:0
 anillo(g,q,0,alto,z)
 const color=new T.Color(c.color),sombra=tinta(color,0x482e21,.27)
 const top=v(0,alto-diametros[q.d]/200,z)
 const n=pared?2:4
 for(let i=0;i<n;i++){
  const a=tau*i/n+(!pared?PI/4:0)
  const pie=polar(a).multiplyScalar(r+.004);pie.y=h
  const hebras=b===0?2:3,vueltas=c.vueltas,ancho=c.radio*(b===2?1.6:1)
  for(let j=0;j<hebras;j++){
   const path=[]
   for(let k=0;k<=vueltas*4;k++){
    const u=k/(vueltas*4),theta=tau*(vueltas*u+j/hebras)
    const pt=pie.clone().lerp(top,u),lat=polar(a+PI/2)
    pt.addScaledVector(lat,ancho*(b===2?sin(theta):cos(theta)))
    pt.addScaledVector(polar(a),c.radio*(b===2?.65*sin(theta*2):sin(theta)))
    if(b>=3)pt.addScaledVector(lat,.024*sin(u*PI*(b===3?6:10))*(i%2?1:-1))
    path.push(pt)
   }
   m.tallo(path,c.radio*.72,j===1?sombra:color,c.radio*.72,5)
  }
  const q0=offset(pie,y,-.004)
  for(const s of [-1,1]){
   const a1=a+s*PI/n
   m.tallo([q0,offset(polar(a1).multiplyScalar(r*1.05),y,h*.54),offset(polar(a).multiplyScalar(.72*r),y,.008),v(0,-.012,0)],c.radio,color,c.radio,6)
  }
  if(b>=3){
   const otro=polar(a+tau/n).multiplyScalar(r+.004);otro.y=h
   for(let j=1;j<=3;j++){
    const t=.18*j
    m.tallo([pie.clone().lerp(top,t-.15),pie.clone().lerp(otro,.5).lerp(top,t-.075),otro.clone().lerp(top,t)],.0029,color,.0029,5)
    m.huevo(pie.clone().lerp(top,t),.008,.012,.008,j===2?acabados[q.m]:color)
   }
  }
 }
 if(b>=4)for(let i=0;i<13;i++){
  const a=tau*i/13
  m.tallo([v(0,-.009,0),v(.007*cos(a),-.045,.007*sin(a)),v(.021*cos(a),-(b===4?.115:.19)+.014*sin(i),.021*sin(a))],.0028,color,.0015,5)
 }
 m.huevo(top,.012,.028,.012,color);m.huevo(v(0,-.015,0),.014,.018,.014,sombra)
 m.montar(g,'Trenzado')
}
export function conjunto(q,ejemplo=false,vasos=null){
 const g=new T.Group(),p=macetas[q.i],slots=[]
 const alto=p.j===4?1.03:p.pared?.56:.76
 for(const [j,[x,y,z]] of centros(p).entries()){
  const f=grupo(g,x,y,z)
  slots.push(f)
  const i=vasos?vasos[j]:q.u===1?null:p.i
  if(i===-1)continue
  if(q.u!==2)soporte(f,q,p,alto-y)
  if(i!=null){
   vaso(f,macetas[i])
   if(ejemplo){
    cil(f,0x583f30,0,borde(p.h)-.005,0,radioTierra(p.r),.01,radioTierra(p.r)-.005)
    const plant=follaje({edad:2.75,clave:['O082','X050','O095'][j],semillaVisual:672+j},p.r,p.n===3?.32:.48,p.pared)
    plant.g.position.y=borde(p.h);f.add(plant.g)
   }
  }
 }
 if(p.n===3&&q.u!==2){
  caja(g,acabados[q.m],0,alto+.024,p.pared?-p.r-.018:0,.63,.017,.017,.006)
  if(p.j===5)arco(g,acabados[q.m],[[0,alto+.024,0],[0,alto+.024,.156]],.009,3)
 }
 return {g,slots,alto}
}
export function bolsa(g,q){
 const papel=0xc68f56
 caja(g,papel,0,-.16,0,.157,.16,.002)
 caja(g,0xdbad77,0,-.16,-.073,.157,.16,.002)
 for(const d of [-1,1]){
  caja(g,0xb48052,d*.078,-.16,-.036,.002,.16,.074)
  // Dos asas se reúnen en un tramo horizontal que atraviesa el puño.
  const z=-.036+d*.004
  arco(g,0x775135,[[-.054,-.09,d*.035-.036],[-.062,-.016,z],[-.049,-.002,z],[0,0,z],[.049,-.002,z],[.062,-.016,z],[.054,-.09,d*.035-.036]],.0037,32)
 }
 caja(g,papel,0,-.24,-.036,.157,.003,.074)
 for(let i=0;i<5;i++)aro(g,cuerdas[q.c].color,0,-.124+i*.009,-.036,.055,.005).scale.y=.51
 // Dentro de la bolsa el segundo eslabón se pliega sobre el primero.
 anillo(g,q,0,-.136,-.036,true)
 for(const d of [-1,1])bola(g,0x285b45,.012*d,-.163,.002,.013,.025,.002).rotation.z=-d*.61
 soldar(g)
}
export function tijeras(){
 const g=new T.Group(),mano=mano20({largo:.34}),theta=.21
 mano.update(anillas(theta));g.add(mano.root)
 const util=grupo(g)
 for(const d of [-1,1]){
  const a=grupo(util,0,0,d*.0022)
  a.rotation.z=d*theta
  caja(a,0xc8dad9,-.032,0,0,.107,.011,.004,.002)
  arco(a,0x207061,[[.006,0,0],[.028,.013*d,0],[.052,.025*d,0]],.006)
  const ojo=aro(a,0x247964,.091,.024*d,0,.021,.0045)
  ojo.rotation.x=0;ojo.scale.x=d>0?1.16:2.62
 }
 cil(util,0xe3b463,0,0,0,.008,.014).rotation.x=PI/2
 soldar(util)
 g.position.set(.129,-.13,-.49);g.rotation.set(-.32,-.78,-.22)
 return g
}
