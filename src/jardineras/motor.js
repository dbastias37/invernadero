import {macetas as colgantes} from '../aereas/catalogo.js'
import {porClave} from '../vivero/catalogo.js'
import {valido} from './espacio.js'
import {jardin,lugar,plazas,producto,unidad} from './catalogo.js'
import {guiar,podar} from './guias.js'

export function reservada(f,lote=[]){
 return !!f&&lote.some(p=>plazas(f).includes(p.lugar))
}
export function validar(s,k){
 if(!jardin(k))return
 const f=unidad(s,k)
 if(!f?.pos||!plazas(f).includes(k))return 'Instala primero la jardinera o cuelga una maceta.'
}
export function desmarcar(s,f){
 if(!f)return
 for(const k of plazas(f)){
  const p=s.plantas[k]
  if(p){delete p.precio;delete p.angulo}
 }
}
export function accionJardin(s,o,lote=[],cajas=[]){
 const f=s.jardineras?.find(f=>f.id===o.unidad)
 if(!f||reservada(f,lote))return
 const {accion}=o
 if(accion==='colocar'){
  if(!valido(s,f,o.sitio,cajas))return
  const {x,z,a}=o.sitio
  f.pos={x,z,a}
  return f.maceta==null?'Panel instalado · Cuelga las macetas en los ganchos.':
   'Jardinera instalada · Vierte desde cualquier espacio y alisa toda la tierra de una pasada.'
 }
 if(accion==='unir'){
  const d=s.jardineras.find(q=>q.id===o.otra)
  if(!d?.pos||d===f||reservada(d,lote)||f.panel!=null&&d.panel!=null||f.maceta!=null&&d.maceta!=null)return
  const base=f.maceta!=null?f:d,panel=f.panel!=null?f:d
  desmarcar(s,base);desmarcar(s,panel)
  Object.assign(base,{panel:panel.panel,soporte:panel.soporte,vasos:panel.vasos,pos:d.pos})
  for(let j=0;j<3;j++)guiar(s.plantas[lugar(base,j)],base)
  s.jardineras.splice(s.jardineras.indexOf(panel),1)
  return 'Panel acoplado · Las enredaderas buscarán los huecos.'
 }
 if(!f.pos||f.panel==null)return
 if(accion==='separar'&&f.maceta!=null){
  desmarcar(s,f)
  const {soporte,panel,vasos}=f
  for(let j=0;j<3;j++){
   const p=s.plantas[lugar(f,j)]
   if(p)p.panelGuiado=soporte
  }
  s.jardineras.push({id:soporte,maceta:null,panel,soporte,vasos})
  Object.assign(f,{panel:null,soporte:null,vasos:[null,null]})
  return 'Panel separado · Colócalo desde Jardineras en la rueda.'
 }
 if(accion==='colgar'&&[0,1].includes(o.gancho)&&f.vasos[o.gancho]==null&&colgantes[o.i]&&s.recambios?.[o.i]>0){
  desmarcar(s,f)
  f.vasos[o.gancho]=o.i;s.recambios[o.i]--
  return 'Maceta colgada · Llénala, alisa la tierra y planta desde aquí.'
 }
 if(accion==='descolgar'&&[0,1].includes(o.gancho)){
  const k=lugar(f,o.gancho+3),i=f.vasos[o.gancho]
  if(i==null||s.plantas[k]||s.medio?.suelos[k]?.ml)return
  desmarcar(s,f)
  f.vasos[o.gancho]=null;s.recambios??={}
  s.recambios[i]=(s.recambios[i]||0)+1
  return 'Maceta vacía devuelta a la rueda.'
 }
 if(accion==='podar'&&plazas(f).includes(o.lugar))return podar(s,f,s.plantas[o.lugar],o)
}
// El objeto derivado solo existe durante la cotización. Nunca se copian
// plantas al guardado ni se cuenta una raíz como una segunda maceta.
export function composicion(s,p){
 const f=unidad(s,p?.lugar)
 if(!f)return p
 const todas=plazas(f).map(k=>s.plantas[k]).filter(Boolean)
 const otras=todas.filter(x=>x.id!==p.id)
 const costo=producto(f.maceta,f.panel).precio+f.vasos.reduce((a,i)=>a+(colgantes[i]?.precio||0),0)
 const extra=Math.round(costo*1.23/10)*10
 return {...p,arreglo:{costo,extra,otras,nombre:todas.map(q=>porClave.get(q.clave).nombre).join(' + ')}}
}
export function retirar(s,p){
 const f=unidad(s,p.lugar)
 if(!f)return
 for(const k of plazas(f)){
  delete s.plantas[k]
  if(s.medio)delete s.medio.suelos[k]
 }
 s.jardineras.splice(s.jardineras.indexOf(f),1)
}
