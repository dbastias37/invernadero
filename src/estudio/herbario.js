import {planta100} from "./plantas100.js"
import {nuevaPlanta} from './ampliacion.js'
import * as T from 'three'
import {Malla,v,y,offset,polar,curva,tinta,cos,sin,PI,tau,max,min,azar,medir,limpiar} from './malla.js'
import {perfil,cultivos} from './cultivos.js'
import {semilla,raiz,suelo} from './subterraneo.js'
import {copa,flores} from './follaje.js'
import {mano20} from '../qx/manos.js'
import {dedos} from './gestos.js'
import {papelRaiz} from './papelRaiz.js'
export function crearRaiz(e,f){
 if(e.familia!==undefined)return planta100(e,f)
 if(e.j!==undefined)return nuevaPlanta(e,f)
 const {pose:t,variante=0,semillaVisual:key=7481,modo='ciclo',estres=0,corte=true,lod=0}=f
 let avanzar=null
 const g=new T.Group(),tejido=new T.Group(),m=new Malla(lod,f.detalle,f.macetaReal),r=k=>azar(key,k),{l,r:R,alto}=perfil(e,variante)
 m.epidermis(e.clave,key,t)
 const id=e.clave+'-'+e.id+'-'+variante+'-'+key
 g.name=id;tejido.name='individuo.'+id;g.add(tejido)
 const origen=v(0,alto*curva(t,3.2,7),0)
 const b={e,t,m,r,variante,origen,estres}
 const final=modo==='semillero',sacar=modo==='extraccion',producto=modo==='producto'
 if(modo==='sobre')papelRaiz(g,e,f)
 else {
  if(t<1.98){
   const escala=1-curva(t,1.32,1.98)
   const salida=offset(origen,y,.019*curva(t,1.12,2.07))
   const centro=offset(salida,y,e.h*.0005*escala)
   semilla(m,e,centro,curva(t,.12,1.29),r,salida,escala)
  }
  if(t>.15){
   raiz(b)
   if(!producto)copa(b)
   if(final)flores(b)
  }
  m.montar(tejido)
  const c=curva(t,2.44,3.47)
  if(c&&!producto&&corte){
   const terron=new T.Group()
   suelo(e,t,variante,key).montar(terron,'Perfil de suelo')
   terron.scale.setScalar(c);g.add(terron)
  }
  if(sacar){
   const H=mano20({detalle:1})
   H.cuff.corto(true)
   g.add(H.root)
   avanzar=t=>{
   const q=curva(t,7,8),grip=curva(q,.05,.29),sube=curva(q,.34,.85),libre=1-grip
   const sueloY=l-alto+.085
   tejido.position.set(.008*sin(PI*sube),sueloY*sube, .018*sube)
   tejido.rotation.z=.065*sin(PI*curva(q,.23,.51))-.083*sube
   const anchor=origen.clone().applyQuaternion(tejido.quaternion).add(tejido.position)
   const w=min(.017,R*.37)
   H.root.position.copy(anchor).add(v(.106*libre,.008+.047*libre,.081*libre))
   H.root.rotation.set(.27,1.22,-.06-.083*sube)
   H.update(dedos({id:'tirar',agarre:'pinza'},1,libre,w*100))
   }
   avanzar(t)
  }
 }
 g.userData.organos=m.organos
 return {raiz:g,id,avanzar,medir:()=>medir(g),destruir(){g.removeFromParent();limpiar(g)}}
}
