import * as T from 'three'
import {grupo,cil} from '../estudio/taller.js'
import {macetas,decodificar} from './catalogo.js'
import {ramifica} from './ramas.js'
import {borde,radioTierra} from './interior.js'
import {follaje} from './follaje.js'
import {bolsa,vaso} from './modelos.js'
import {porClave} from '../vivero/catalogo.js'
import {tejido} from '../vivero/escena.js'

export function prepararEntrega({sku,i,p},mano=false){
 const g=new T.Group(),config=decodificar(sku),m=macetas[i]
 const mac=grupo(g,mano?.17:-.239,mano?-.274:0,mano?-.59:.012)
 const paquete=grupo(g,mano?-.19:.239,mano?-.126:.012,mano?-.52:.012)
 bolsa(paquete,config)
 vaso(mac,m)
 cil(mac,0x50342b,0,borde(m.h)-.005,0,radioTierra(m.r),.01,radioTierra(m.r)-.005)
 const planta=ramifica(p)?follaje(p,m.r,.52,false).g:tejido(porClave.get(p.clave),{ejemplar:p,pose:p.edad,variante:p.variante,semillaVisual:p.semillaVisual,lod:1,estres:0},true)
 if(!ramifica(p)){
  const size=new T.Box3().setFromObject(planta).getSize(new T.Vector3())
  planta.scale.setScalar(Math.min(1,m.r*2.5/Math.max(.001,size.x,size.z)))
 }
 planta.position.y=borde(m.h);mac.add(planta)
 if(mano){mac.scale.setScalar(.72);paquete.scale.setScalar(.84)}
 g.name='Planta y bolsa de trenzado'
 return g
}
