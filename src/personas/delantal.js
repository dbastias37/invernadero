import * as T from 'three'
import {shell,mesh,clamp,smooth} from '../qx/forma.js'

const tela=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide})
// El faldón se cose al peto por debajo del bolsillo y se apoya en el
// muslo que va delante. La pose usa las medidas locales del mismo modelo.
export function faldon(torso,perfil){
 if(perfil.oficio!=='operador'||perfil.variante!==10)return
 const m=28,n=26,ancho=perfil.hombre?1.09:1,fondo=perfil.hombre?1.065:1
 const izq=new T.Vector3(),der=new T.Vector3(),inv=new T.Matrix4()
 const color=new T.Color(perfil.apariencia.tela),hilo=color.clone().lerp(new T.Color('#f3d7a4'),.38)
 let paso=0
 function patron(u,v){
  const x=2*u-1,caida=1-v,peso=smooth(caida)
  const r=.23*ancho,angulo=1.326*x
  const a=r*Math.sin(angulo),b=.182*fondo*Math.cos(angulo)
  const anchoBajo=.231*ancho
  const borde=smooth((Math.abs(x)-.87)/.13)
  const y=.11-.407*caida+(.012*borde+.008*Math.sin(6*x+paso))*peso
  const curva=smooth(caida/.58)
  const z=b+( .147+.028*(1-x*x)-b)*curva
  const pierna=izq.z+(der.z-izq.z)*smooth(.5+x*.75)
  const apoyo=Math.max(0,pierna-.03)*peso
  const vuelo=.009*Math.sin(11*x+paso*.42)*peso
  return [a+(anchoBajo*x-a)*curva,y,z+apoyo+vuelo+.003]
 }
 const geo=shell(m,n,patron,false)
 const pieza=mesh(torso,geo,(_,y,z,i)=>{
  const k=i%(m+1),fila=Math.floor(i/(m+1))
  if(fila===1||k===1||k===m-1)return hilo
  return color.clone().multiplyScalar(.85+.15*clamp(z/.175))
 })
 pieza.name='Delantal · faldón de trabajo'
 pieza.material=tela;pieza.frustumCulled=false;pieza.userData.flex=true
 return {
  rodilla(lado,k){
   if(lado===-1)inv.copy(torso.matrix).invert()
   ;(lado<0?izq:der).copy(k).applyMatrix4(inv)
  },
  coser(phi,camina){
   paso=Math.sin(phi+.35)*camina
   shell(m,n,patron,false,geo)
  }
 }
}
